package br.com.lincros.nifi.merge;

import java.io.IOException;
import java.io.InputStream;
import java.io.OutputStream;
import java.nio.charset.StandardCharsets;
import java.util.ArrayList;
import java.util.Collections;
import java.util.Comparator;
import java.util.HashMap;
import java.util.HashSet;
import java.util.Iterator;
import java.util.LinkedHashMap;
import java.util.List;
import java.util.Map;
import java.util.Set;
import java.util.concurrent.TimeUnit;
import org.apache.nifi.annotation.behavior.InputRequirement;
import org.apache.nifi.annotation.behavior.ReadsAttribute;
import org.apache.nifi.annotation.behavior.ReadsAttributes;
import org.apache.nifi.annotation.behavior.TriggerSerially;
import org.apache.nifi.annotation.behavior.TriggerWhenEmpty;
import org.apache.nifi.annotation.behavior.WritesAttribute;
import org.apache.nifi.annotation.behavior.WritesAttributes;
import org.apache.nifi.annotation.documentation.CapabilityDescription;
import org.apache.nifi.annotation.documentation.Tags;
import org.apache.nifi.annotation.lifecycle.OnScheduled;
import org.apache.nifi.annotation.lifecycle.OnStopped;
import org.apache.nifi.components.AllowableValue;
import org.apache.nifi.components.PropertyDescriptor;
import org.apache.nifi.expression.ExpressionLanguageScope;
import org.apache.nifi.flowfile.FlowFile;
import org.apache.nifi.flowfile.attributes.CoreAttributes;
import org.apache.nifi.processor.AbstractSessionFactoryProcessor;
import org.apache.nifi.processor.DataUnit;
import org.apache.nifi.processor.ProcessContext;
import org.apache.nifi.processor.ProcessSession;
import org.apache.nifi.processor.ProcessSessionFactory;
import org.apache.nifi.processor.ProcessorInitializationContext;
import org.apache.nifi.processor.Relationship;
import org.apache.nifi.processor.exception.ProcessException;
import org.apache.nifi.processor.util.StandardValidators;

/**
 * Junta fragmentos (ex.: saídas de SplitJson/SplitXml/SplitText) sem travar o fluxo.
 *
 * <p>Diferente do MergeContent do NiFi 1.23, um grupo quebrado nunca fica preso na fila: grupos que passam do tempo
 * limite, que recebem um fragmento com erro ou que excedem os limites de memória são enviados para
 * {@code incomplete}, e fragmentos que chegam depois disso também vão direto para {@code incomplete}.</p>
 */
@TriggerSerially
@TriggerWhenEmpty
@InputRequirement(InputRequirement.Requirement.INPUT_REQUIRED)
@Tags({"merge", "defragment", "fragment", "bin", "concat", "join", "timeout", "juntar", "fragmentos", "lote"})
@CapabilityDescription("Junta fragmentos do mesmo grupo (por padrão, fragment.identifier) num único FlowFile, "
        + "como o MergeContent em modo Defragment, mas sem travar a fila. O grupo é fechado quando chegam todos os "
        + "fragmentos (fragment.count) ou quando chega um FlowFile marcador de fim. Grupos incompletos por mais "
        + "que o tempo limite, grupos com um fragmento de erro e grupos excedentes vão para 'incomplete', e "
        + "fragmentos atrasados de um grupo já descartado também vão direto para 'incomplete'.")
@ReadsAttributes({
    @ReadsAttribute(attribute = "fragment.identifier", description = "Grupo (configurável em 'Identificador do grupo')"),
    @ReadsAttribute(attribute = "fragment.index", description = "Ordem do fragmento (configurável em 'Ordem do fragmento')"),
    @ReadsAttribute(attribute = "fragment.count", description = "Total esperado (configurável em 'Total de fragmentos')"),
    @ReadsAttribute(attribute = "segment.original.filename", description = "Vira o filename do FlowFile juntado")
})
@WritesAttributes({
    @WritesAttribute(attribute = "merge.group", description = "Identificador do grupo"),
    @WritesAttribute(attribute = "merge.count", description = "Quantos fragmentos foram juntados (ou recebidos, em incomplete)"),
    @WritesAttribute(attribute = "merge.expected", description = "Quantos fragmentos eram esperados, se conhecido"),
    @WritesAttribute(attribute = "merge.bin.age", description = "Tempo, em ms, que o grupo ficou aberto"),
    @WritesAttribute(attribute = "merge.reason", description = "Por que o grupo foi fechado: complete, marker, "
            + "max-entries, timeout, aborted, late-fragment, evicted-groups, evicted-flowfiles"),
    @WritesAttribute(attribute = "merge.missing", description = "Em incomplete: índices que não chegaram, se conhecidos"),
    @WritesAttribute(attribute = "merge.error", description = "Em failure: motivo")
})
public class SafeMergeContent extends AbstractSessionFactoryProcessor {

    static final String R_COMPLETE = "complete";
    static final String R_MARKER = "marker";
    static final String R_MAX_ENTRIES = "max-entries";
    static final String R_TIMEOUT = "timeout";
    static final String R_ABORTED = "aborted";
    static final String R_LATE = "late-fragment";
    static final String R_EVICTED_GROUPS = "evicted-groups";
    static final String R_EVICTED_FLOWFILES = "evicted-flowfiles";

    static final AllowableValue FORMAT_CONCAT = new AllowableValue("concat", "Concatenar",
            "Junta o conteúdo dos fragmentos, com Cabeçalho, Separador e Rodapé opcionais");
    static final AllowableValue FORMAT_JSON_ARRAY = new AllowableValue("json-array", "Array JSON",
            "Cada fragmento é um JSON; o resultado é [frag1,frag2,...]. Cabeçalho/Separador/Rodapé são ignorados");

    static final AllowableValue MARKER_INCLUDE = new AllowableValue("include", "Incluir no resultado",
            "O conteúdo do marcador entra no FlowFile juntado (na posição de ordem dele)");
    static final AllowableValue MARKER_EXCLUDE = new AllowableValue("exclude", "Não incluir",
            "O marcador só fecha o grupo; vai para 'original' e não entra no conteúdo juntado");

    public static final PropertyDescriptor GROUP_ID = new PropertyDescriptor.Builder()
            .name("group-id")
            .displayName("Identificador do grupo")
            .description("Fragmentos com o mesmo valor são juntados. FlowFile sem valor vai para failure.")
            .required(true)
            .defaultValue("${fragment.identifier}")
            .expressionLanguageSupported(ExpressionLanguageScope.FLOWFILE_ATTRIBUTES)
            .addValidator(StandardValidators.NON_EMPTY_VALIDATOR)
            .build();

    public static final PropertyDescriptor EXPECTED_COUNT = new PropertyDescriptor.Builder()
            .name("expected-count")
            .displayName("Total de fragmentos")
            .description("Quantos fragmentos o grupo tem. Quando todos chegam, o grupo é juntado. Deixe vazio "
                    + "se o grupo for fechado só por marcador de fim ou por 'Máximo de fragmentos por grupo'.")
            .required(false)
            .defaultValue("${fragment.count}")
            .expressionLanguageSupported(ExpressionLanguageScope.FLOWFILE_ATTRIBUTES)
            .addValidator(StandardValidators.NON_EMPTY_VALIDATOR)
            .build();

    public static final PropertyDescriptor ORDER = new PropertyDescriptor.Builder()
            .name("fragment-order")
            .displayName("Ordem do fragmento")
            .description("Número usado para ordenar os fragmentos no resultado. Sem valor, vale a ordem de chegada. "
                    + "Também detecta fragmento duplicado (mesmo número duas vezes no grupo).")
            .required(false)
            .defaultValue("${fragment.index}")
            .expressionLanguageSupported(ExpressionLanguageScope.FLOWFILE_ATTRIBUTES)
            .addValidator(StandardValidators.NON_EMPTY_VALIDATOR)
            .build();

    public static final PropertyDescriptor END_MARKER = new PropertyDescriptor.Builder()
            .name("end-marker")
            .displayName("Marcador de fim do grupo")
            .description("Expressão que, quando 'true', indica que este FlowFile fecha o grupo, ex.: "
                    + "${ultimo:equals('true')}. O grupo é juntado na hora, mesmo sem 'Total de fragmentos'.")
            .required(false)
            .expressionLanguageSupported(ExpressionLanguageScope.FLOWFILE_ATTRIBUTES)
            .addValidator(StandardValidators.NON_EMPTY_VALIDATOR)
            .build();

    public static final PropertyDescriptor MARKER_STRATEGY = new PropertyDescriptor.Builder()
            .name("end-marker-strategy")
            .displayName("Conteúdo do marcador")
            .required(true)
            .allowableValues(MARKER_INCLUDE, MARKER_EXCLUDE)
            .defaultValue(MARKER_INCLUDE.getValue())
            .dependsOn(END_MARKER)
            .build();

    public static final PropertyDescriptor ABORT_CONDITION = new PropertyDescriptor.Builder()
            .name("abort-condition")
            .displayName("Condição de erro do grupo")
            .description("Expressão que, quando 'true', descarta o grupo inteiro na hora: o fragmento e os que já "
                    + "chegaram vão para 'incomplete'. Ex.: ${erro:isEmpty():not()} ou ${http.status.code:ge(400)}. "
                    + "Assim um ramo que falhou não deixa os outros fragmentos esperando.")
            .required(false)
            .expressionLanguageSupported(ExpressionLanguageScope.FLOWFILE_ATTRIBUTES)
            .addValidator(StandardValidators.NON_EMPTY_VALIDATOR)
            .build();

    public static final PropertyDescriptor MAX_BIN_AGE = new PropertyDescriptor.Builder()
            .name("max-bin-age")
            .displayName("Tempo limite do grupo")
            .description("Tempo máximo que um grupo fica aberto esperando fragmentos. Depois disso, os fragmentos "
                    + "que chegaram vão para 'incomplete' e a fila é liberada.")
            .required(true)
            .defaultValue("5 min")
            .addValidator(StandardValidators.TIME_PERIOD_VALIDATOR)
            .build();

    public static final PropertyDescriptor MAX_ENTRIES = new PropertyDescriptor.Builder()
            .name("max-entries")
            .displayName("Máximo de fragmentos por grupo")
            .description("Opcional. Ao atingir esta quantidade, o grupo é juntado mesmo sem 'Total de fragmentos'.")
            .required(false)
            .addValidator(StandardValidators.POSITIVE_INTEGER_VALIDATOR)
            .build();

    public static final PropertyDescriptor MAX_GROUPS = new PropertyDescriptor.Builder()
            .name("max-groups")
            .displayName("Máximo de grupos abertos")
            .description("Se passar disso, o grupo aberto há mais tempo vai para 'incomplete' para dar lugar ao novo.")
            .required(true)
            .defaultValue("1000")
            .addValidator(StandardValidators.POSITIVE_INTEGER_VALIDATOR)
            .build();

    public static final PropertyDescriptor MAX_HELD = new PropertyDescriptor.Builder()
            .name("max-held-flowfiles")
            .displayName("Máximo de FlowFiles retidos")
            .description("Total de fragmentos que o processor segura esperando, somando todos os grupos. Se passar "
                    + "disso, os grupos mais antigos vão para 'incomplete'. Use um valor ABAIXO do back pressure "
                    + "da fila de entrada (padrão do NiFi: 10000): os fragmentos retidos contam na fila, e se ela "
                    + "encher o fragmento que falta nunca chega.")
            .required(true)
            .defaultValue("5000")
            .addValidator(StandardValidators.POSITIVE_INTEGER_VALIDATOR)
            .build();

    public static final PropertyDescriptor LATE_MEMORY = new PropertyDescriptor.Builder()
            .name("closed-group-memory")
            .displayName("Lembrar grupos descartados por")
            .description("Por quanto tempo um grupo descartado (timeout, erro, excesso) é lembrado. Fragmentos dele "
                    + "que chegarem nesse período vão direto para 'incomplete' em vez de abrir um grupo novo que "
                    + "ficaria esperando. Use 0 sec para desligar.")
            .required(true)
            .defaultValue("30 min")
            .addValidator(StandardValidators.TIME_PERIOD_VALIDATOR)
            .build();

    public static final PropertyDescriptor FORMAT = new PropertyDescriptor.Builder()
            .name("merge-format")
            .displayName("Formato do resultado")
            .required(true)
            .allowableValues(FORMAT_CONCAT, FORMAT_JSON_ARRAY)
            .defaultValue(FORMAT_CONCAT.getValue())
            .build();

    public static final PropertyDescriptor HEADER = new PropertyDescriptor.Builder()
            .name("header")
            .displayName("Cabeçalho")
            .description("Texto no início do resultado. Aceita \\n e \\t. Ex.: <Lote>")
            .required(false)
            .addValidator(StandardValidators.NON_EMPTY_VALIDATOR)
            .dependsOn(FORMAT, FORMAT_CONCAT)
            .build();

    public static final PropertyDescriptor DEMARCATOR = new PropertyDescriptor.Builder()
            .name("demarcator")
            .displayName("Separador")
            .description("Texto entre um fragmento e outro. Aceita \\n e \\t. Ex.: \\n")
            .required(false)
            .addValidator(StandardValidators.NON_EMPTY_VALIDATOR)
            .dependsOn(FORMAT, FORMAT_CONCAT)
            .build();

    public static final PropertyDescriptor FOOTER = new PropertyDescriptor.Builder()
            .name("footer")
            .displayName("Rodapé")
            .description("Texto no fim do resultado. Aceita \\n e \\t. Ex.: </Lote>")
            .required(false)
            .addValidator(StandardValidators.NON_EMPTY_VALIDATOR)
            .dependsOn(FORMAT, FORMAT_CONCAT)
            .build();

    public static final Relationship REL_MERGED = new Relationship.Builder()
            .name("merged").description("O FlowFile juntado").build();
    public static final Relationship REL_ORIGINAL = new Relationship.Builder()
            .name("original").description("Os fragmentos que foram juntados com sucesso").build();
    public static final Relationship REL_INCOMPLETE = new Relationship.Builder()
            .name("incomplete").description("Fragmentos de grupos que não puderam ser juntados (tempo limite, "
                    + "erro, excesso ou fragmento atrasado). Veja merge.reason. A fila nunca fica presa.").build();
    public static final Relationship REL_FAILURE = new Relationship.Builder()
            .name("failure").description("FlowFile sem grupo, com número inválido ou fragmento duplicado "
                    + "(veja merge.error). O grupo dele continua normalmente.").build();

    private static final int BATCH_SIZE = 1000;

    private List<PropertyDescriptor> descriptors;
    private Set<Relationship> relationships;

    /** Grupos abertos, do mais antigo para o mais novo. */
    private final LinkedHashMap<String, Bin> bins = new LinkedHashMap<>();
    /** Grupos descartados recentemente -> momento (ms) em que deixam de ser lembrados. */
    private final LinkedHashMap<String, Long> closedGroups = new LinkedHashMap<>();

    @Override
    protected void init(ProcessorInitializationContext context) {
        List<PropertyDescriptor> props = new ArrayList<>();
        props.add(GROUP_ID);
        props.add(EXPECTED_COUNT);
        props.add(ORDER);
        props.add(END_MARKER);
        props.add(MARKER_STRATEGY);
        props.add(ABORT_CONDITION);
        props.add(MAX_BIN_AGE);
        props.add(MAX_ENTRIES);
        props.add(MAX_GROUPS);
        props.add(MAX_HELD);
        props.add(LATE_MEMORY);
        props.add(FORMAT);
        props.add(HEADER);
        props.add(DEMARCATOR);
        props.add(FOOTER);
        descriptors = Collections.unmodifiableList(props);
        Set<Relationship> rels = new HashSet<>();
        rels.add(REL_MERGED);
        rels.add(REL_ORIGINAL);
        rels.add(REL_INCOMPLETE);
        rels.add(REL_FAILURE);
        relationships = Collections.unmodifiableSet(rels);
    }

    @Override
    public Set<Relationship> getRelationships() {
        return relationships;
    }

    @Override
    protected List<PropertyDescriptor> getSupportedPropertyDescriptors() {
        return descriptors;
    }

    @OnScheduled
    public void onScheduled(ProcessContext context) {
        bins.clear();
        closedGroups.clear();
    }

    @OnStopped
    public void onStopped() {
        // Devolve para a fila tudo o que estava retido: nada se perde ao parar o processor.
        for (Bin bin : bins.values()) {
            try {
                bin.session.rollback();
            } catch (RuntimeException e) {
                getLogger().warn("Falha ao devolver o grupo {} para a fila", bin.groupId, e);
            }
        }
        bins.clear();
    }

    @Override
    public void onTrigger(ProcessContext context, ProcessSessionFactory sessionFactory) throws ProcessException {
        Settings cfg = new Settings(context);
        long now = System.currentTimeMillis();
        purgeClosedGroups(now);

        ProcessSession session = sessionFactory.createSession();
        List<FlowFile> flowFiles = session.get(BATCH_SIZE);
        // Fechamentos decididos nesta rodada, executados depois que o lote de entrada for confirmado.
        List<Closing> closings = new ArrayList<>();
        try {
            for (FlowFile ff : flowFiles) {
                handle(ff, cfg, session, sessionFactory, closings, now);
            }
            session.commitAsync();
        } catch (RuntimeException e) {
            session.rollback();
            throw e;
        }

        // Grupos vencidos por tempo.
        for (Iterator<Bin> it = bins.values().iterator(); it.hasNext(); ) {
            Bin bin = it.next();
            if (now - bin.created >= cfg.maxAgeMillis) {
                it.remove();
                closings.add(new Closing(bin, R_TIMEOUT));
            }
        }
        // Limites de grupos e de FlowFiles retidos: descarta os mais antigos.
        enforceLimits(cfg, closings);

        for (Closing c : closings) {
            finish(c, cfg, now);
        }
        if (flowFiles.isEmpty() && closings.isEmpty()) {
            context.yield();
        }
    }

    private void handle(FlowFile ff, Settings cfg, ProcessSession session, ProcessSessionFactory factory,
            List<Closing> closings, long now) {
        String groupId = trimToNull(cfg.context.getProperty(GROUP_ID).evaluateAttributeExpressions(ff).getValue());
        if (groupId == null) {
            fail(session, ff, "FlowFile sem identificador de grupo");
            return;
        }

        Integer order = null;
        String orderText = cfg.context.getProperty(ORDER).isSet()
                ? trimToNull(cfg.context.getProperty(ORDER).evaluateAttributeExpressions(ff).getValue()) : null;
        if (orderText != null) {
            order = parseInt(orderText);
            if (order == null) {
                fail(session, ff, "Ordem do fragmento não é um número: " + orderText);
                return;
            }
        }

        Integer expected = null;
        String expectedText = cfg.context.getProperty(EXPECTED_COUNT).isSet()
                ? trimToNull(cfg.context.getProperty(EXPECTED_COUNT).evaluateAttributeExpressions(ff).getValue()) : null;
        if (expectedText != null) {
            expected = parseInt(expectedText);
            if (expected == null || expected < 1) {
                fail(session, ff, "Total de fragmentos inválido: " + expectedText);
                return;
            }
        }

        boolean abort = cfg.hasAbort && Boolean.parseBoolean(
                cfg.context.getProperty(ABORT_CONDITION).evaluateAttributeExpressions(ff).getValue());
        boolean marker = cfg.hasMarker && Boolean.parseBoolean(
                cfg.context.getProperty(END_MARKER).evaluateAttributeExpressions(ff).getValue());

        Bin bin = bins.get(groupId);
        if (bin == null && closedGroups.containsKey(groupId)) {
            // Grupo já descartado: não abre um grupo novo que ficaria esperando para sempre.
            FlowFile out = session.putAllAttributes(ff, incompleteAttributes(groupId, R_LATE, 1, expected, 0L, null));
            session.transfer(out, REL_INCOMPLETE);
            return;
        }
        if (bin == null) {
            bin = new Bin(groupId, factory.createSession(), now);
            bins.put(groupId, bin);
        }

        if (order != null && bin.orders.contains(order) && !abort) {
            fail(session, ff, "Fragmento duplicado: ordem " + order + " já recebida no grupo " + groupId);
            return;
        }

        session.migrate(bin.session, Collections.singleton(ff));
        bin.add(new Entry(ff, order, bin.entries.size(), marker));
        if (expected != null) {
            if (bin.expected != null && !bin.expected.equals(expected)) {
                bins.remove(groupId);
                bin.note = "Total de fragmentos divergente no grupo: " + bin.expected + " e " + expected;
                closings.add(new Closing(bin, R_ABORTED));
                return;
            }
            bin.expected = expected;
        }

        String reason = null;
        if (abort) {
            reason = R_ABORTED;
        } else if (marker) {
            reason = R_MARKER;
        } else if (bin.expected != null && bin.entries.size() >= bin.expected) {
            reason = R_COMPLETE;
        } else if (cfg.maxEntries != null && bin.entries.size() >= cfg.maxEntries) {
            reason = R_MAX_ENTRIES;
        }
        if (reason != null) {
            bins.remove(groupId);
            closings.add(new Closing(bin, reason));
        }
    }

    private void enforceLimits(Settings cfg, List<Closing> closings) {
        Iterator<Bin> it = bins.values().iterator();
        while (it.hasNext() && bins.size() > cfg.maxGroups) {
            Bin bin = it.next();
            it.remove();
            closings.add(new Closing(bin, R_EVICTED_GROUPS));
        }
        int held = 0;
        for (Bin b : bins.values()) {
            held += b.entries.size();
        }
        it = bins.values().iterator();
        while (it.hasNext() && held > cfg.maxHeld) {
            Bin bin = it.next();
            it.remove();
            held -= bin.entries.size();
            closings.add(new Closing(bin, R_EVICTED_FLOWFILES));
        }
    }

    private void finish(Closing c, Settings cfg, long now) {
        Bin bin = c.bin;
        long age = now - bin.created;
        try {
            boolean success = R_COMPLETE.equals(c.reason) || R_MARKER.equals(c.reason) || R_MAX_ENTRIES.equals(c.reason);
            if (success) {
                merge(bin, c.reason, cfg, age);
            } else {
                String missing = missingIndices(bin);
                Map<String, String> attrs = incompleteAttributes(bin.groupId, c.reason, bin.entries.size(),
                        bin.expected, age, missing);
                if (bin.note != null) {
                    attrs.put("merge.error", bin.note);
                }
                for (Entry e : bin.entries) {
                    bin.session.transfer(bin.session.putAllAttributes(e.flowFile, attrs), REL_INCOMPLETE);
                }
                rememberClosed(bin.groupId, cfg, now);
                getLogger().warn("Grupo {} descartado ({}): {} de {} fragmentos{}", bin.groupId, c.reason,
                        bin.entries.size(), bin.expected == null ? "?" : bin.expected,
                        missing == null ? "" : ", faltando " + missing);
            }
            bin.session.commitAsync();
        } catch (RuntimeException e) {
            getLogger().error("Falha ao fechar o grupo {}; os fragmentos voltam para a fila", bin.groupId, e);
            bin.session.rollback();
        }
    }

    private void merge(Bin bin, String reason, Settings cfg, long age) {
        ProcessSession s = bin.session;
        List<Entry> ordered = new ArrayList<>(bin.entries);
        ordered.sort(Comparator.comparingInt((Entry e) -> e.order == null ? Integer.MAX_VALUE : e.order)
                .thenComparingInt(e -> e.arrival));
        List<FlowFile> content = new ArrayList<>();
        for (Entry e : ordered) {
            if (!(e.marker && cfg.excludeMarker)) {
                content.add(e.flowFile);
            }
        }
        List<FlowFile> all = new ArrayList<>();
        for (Entry e : ordered) {
            all.add(e.flowFile);
        }

        byte[] header = cfg.jsonArray ? "[".getBytes(StandardCharsets.UTF_8) : cfg.header;
        byte[] demarcator = cfg.jsonArray ? ",".getBytes(StandardCharsets.UTF_8) : cfg.demarcator;
        byte[] footer = cfg.jsonArray ? "]".getBytes(StandardCharsets.UTF_8) : cfg.footer;

        FlowFile merged = s.create(all);
        merged = s.write(merged, (OutputStream out) -> {
            if (header != null) {
                out.write(header);
            }
            boolean first = true;
            for (FlowFile part : content) {
                if (!first && demarcator != null) {
                    out.write(demarcator);
                }
                first = false;
                s.read(part, in -> copy(in, out));
            }
            if (footer != null) {
                out.write(footer);
            }
        });

        Map<String, String> attrs = commonAttributes(all);
        attrs.remove("fragment.identifier");
        attrs.remove("fragment.index");
        attrs.remove("fragment.count");
        attrs.remove(CoreAttributes.UUID.key());
        String originalName = all.get(0).getAttribute("segment.original.filename");
        if (originalName != null) {
            attrs.put(CoreAttributes.FILENAME.key(), originalName);
        }
        if (cfg.jsonArray) {
            attrs.put(CoreAttributes.MIME_TYPE.key(), "application/json");
        }
        attrs.put("merge.group", bin.groupId);
        attrs.put("merge.count", String.valueOf(content.size()));
        if (bin.expected != null) {
            attrs.put("merge.expected", String.valueOf(bin.expected));
        }
        attrs.put("merge.bin.age", String.valueOf(age));
        attrs.put("merge.reason", reason);
        merged = s.putAllAttributes(merged, attrs);

        s.transfer(merged, REL_MERGED);
        s.transfer(all, REL_ORIGINAL);
    }

    private static Map<String, String> commonAttributes(List<FlowFile> flowFiles) {
        Map<String, String> common = new HashMap<>(flowFiles.get(0).getAttributes());
        for (int i = 1; i < flowFiles.size() && !common.isEmpty(); i++) {
            Map<String, String> other = flowFiles.get(i).getAttributes();
            common.entrySet().removeIf(e -> !e.getValue().equals(other.get(e.getKey())));
        }
        return common;
    }

    private static String missingIndices(Bin bin) {
        if (bin.expected == null || bin.orders.isEmpty() || bin.expected > 10000) {
            return null;
        }
        // Detecta se os índices começam em 0 (SplitJson/SplitText) ou em 1.
        int base = bin.orders.contains(0) ? 0 : (Collections.min(bin.orders) >= 1 ? 1 : 0);
        StringBuilder sb = new StringBuilder();
        int shown = 0;
        int total = 0;
        for (int i = base; i < base + bin.expected; i++) {
            if (!bin.orders.contains(i)) {
                total++;
                if (shown < 50) {
                    if (sb.length() > 0) {
                        sb.append(',');
                    }
                    sb.append(i);
                    shown++;
                }
            }
        }
        if (total > shown) {
            sb.append(",... (").append(total).append(" no total)");
        }
        return sb.length() == 0 ? null : sb.toString();
    }

    private static Map<String, String> incompleteAttributes(String group, String reason, int received,
            Integer expected, long age, String missing) {
        Map<String, String> attrs = new HashMap<>();
        attrs.put("merge.group", group);
        attrs.put("merge.reason", reason);
        attrs.put("merge.count", String.valueOf(received));
        if (expected != null) {
            attrs.put("merge.expected", String.valueOf(expected));
        }
        attrs.put("merge.bin.age", String.valueOf(age));
        if (missing != null) {
            attrs.put("merge.missing", missing);
        }
        return attrs;
    }

    private void rememberClosed(String groupId, Settings cfg, long now) {
        if (cfg.lateMemoryMillis <= 0) {
            return;
        }
        closedGroups.remove(groupId);
        closedGroups.put(groupId, now + cfg.lateMemoryMillis);
        // Limita a memória: no máximo 100 mil grupos lembrados.
        Iterator<String> it = closedGroups.keySet().iterator();
        while (closedGroups.size() > 100_000 && it.hasNext()) {
            it.next();
            it.remove();
        }
    }

    private void purgeClosedGroups(long now) {
        Iterator<Map.Entry<String, Long>> it = closedGroups.entrySet().iterator();
        while (it.hasNext()) {
            if (it.next().getValue() <= now) {
                it.remove();
            } else {
                break; // inseridos em ordem de expiração (o prazo é igual para todos)
            }
        }
    }

    private void fail(ProcessSession session, FlowFile ff, String message) {
        getLogger().warn("{}: {}", ff, message);
        session.transfer(session.putAttribute(ff, "merge.error", message), REL_FAILURE);
    }

    private static void copy(InputStream in, OutputStream out) throws IOException {
        byte[] buf = new byte[8192];
        int n;
        while ((n = in.read(buf)) != -1) {
            out.write(buf, 0, n);
        }
    }

    private static Integer parseInt(String s) {
        try {
            return Integer.valueOf(s.trim());
        } catch (NumberFormatException e) {
            return null;
        }
    }

    private static String trimToNull(String s) {
        if (s == null) {
            return null;
        }
        String t = s.trim();
        return t.isEmpty() ? null : t;
    }

    static byte[] unescape(String value) {
        if (value == null) {
            return null;
        }
        String v = value.replace("\\n", "\n").replace("\\r", "\r").replace("\\t", "\t");
        return v.getBytes(StandardCharsets.UTF_8);
    }

    private static final class Settings {
        final ProcessContext context;
        final boolean hasAbort;
        final boolean hasMarker;
        final boolean excludeMarker;
        final long maxAgeMillis;
        final Integer maxEntries;
        final int maxGroups;
        final int maxHeld;
        final long lateMemoryMillis;
        final boolean jsonArray;
        final byte[] header;
        final byte[] demarcator;
        final byte[] footer;

        Settings(ProcessContext context) {
            this.context = context;
            hasAbort = context.getProperty(ABORT_CONDITION).isSet();
            hasMarker = context.getProperty(END_MARKER).isSet();
            excludeMarker = hasMarker
                    && MARKER_EXCLUDE.getValue().equals(context.getProperty(MARKER_STRATEGY).getValue());
            maxAgeMillis = context.getProperty(MAX_BIN_AGE).asTimePeriod(TimeUnit.MILLISECONDS);
            maxEntries = context.getProperty(MAX_ENTRIES).isSet() ? context.getProperty(MAX_ENTRIES).asInteger() : null;
            maxGroups = context.getProperty(MAX_GROUPS).asInteger();
            maxHeld = context.getProperty(MAX_HELD).asInteger();
            lateMemoryMillis = context.getProperty(LATE_MEMORY).asTimePeriod(TimeUnit.MILLISECONDS);
            jsonArray = FORMAT_JSON_ARRAY.getValue().equals(context.getProperty(FORMAT).getValue());
            header = unescape(context.getProperty(HEADER).getValue());
            demarcator = unescape(context.getProperty(DEMARCATOR).getValue());
            footer = unescape(context.getProperty(FOOTER).getValue());
        }
    }

    private static final class Entry {
        final FlowFile flowFile;
        final Integer order;
        final int arrival;
        final boolean marker;

        Entry(FlowFile flowFile, Integer order, int arrival, boolean marker) {
            this.flowFile = flowFile;
            this.order = order;
            this.arrival = arrival;
            this.marker = marker;
        }
    }

    private static final class Bin {
        final String groupId;
        final ProcessSession session;
        final long created;
        final List<Entry> entries = new ArrayList<>();
        final Set<Integer> orders = new HashSet<>();
        Integer expected;
        String note;

        Bin(String groupId, ProcessSession session, long created) {
            this.groupId = groupId;
            this.session = session;
            this.created = created;
        }

        void add(Entry e) {
            entries.add(e);
            if (e.order != null) {
                orders.add(e.order);
            }
        }
    }

    private static final class Closing {
        final Bin bin;
        final String reason;

        Closing(Bin bin, String reason) {
            this.bin = bin;
            this.reason = reason;
        }
    }
}
