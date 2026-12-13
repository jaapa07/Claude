package br.com.lincros.nifi.merge;

import static org.junit.jupiter.api.Assertions.assertEquals;

import java.nio.charset.StandardCharsets;
import java.util.HashMap;
import java.util.List;
import java.util.Map;
import org.apache.nifi.util.MockFlowFile;
import org.apache.nifi.util.TestRunner;
import org.apache.nifi.util.TestRunners;
import org.junit.jupiter.api.BeforeEach;
import org.junit.jupiter.api.Test;

class SafeMergeContentTest {

    private TestRunner runner;

    @BeforeEach
    void setUp() {
        runner = TestRunners.newTestRunner(SafeMergeContent.class);
    }

    private void frag(String group, int index, int count, String content, String... extra) {
        Map<String, String> attrs = new HashMap<>();
        attrs.put("fragment.identifier", group);
        attrs.put("fragment.index", String.valueOf(index));
        attrs.put("fragment.count", String.valueOf(count));
        attrs.put("segment.original.filename", group + ".json");
        attrs.put("pedido", group);
        for (int i = 0; i + 1 < extra.length; i += 2) {
            attrs.put(extra[i], extra[i + 1]);
        }
        runner.enqueue(content.getBytes(StandardCharsets.UTF_8), attrs);
    }


    @Test
    void juntaGrupoCompletoNaOrdemMesmoChegandoForaDeOrdem() {
        runner.setProperty(SafeMergeContent.DEMARCATOR, "\\n");
        frag("A", 2, 3, "c");
        frag("A", 0, 3, "a");
        frag("A", 1, 3, "b");
        runner.run();

        runner.assertTransferCount(SafeMergeContent.REL_MERGED, 1);
        runner.assertTransferCount(SafeMergeContent.REL_ORIGINAL, 3);
        runner.assertTransferCount(SafeMergeContent.REL_INCOMPLETE, 0);
        MockFlowFile merged = runner.getFlowFilesForRelationship(SafeMergeContent.REL_MERGED).get(0);
        merged.assertContentEquals("a\nb\nc");
        merged.assertAttributeEquals("filename", "A.json");
        merged.assertAttributeEquals("pedido", "A");
        merged.assertAttributeEquals("merge.count", "3");
        merged.assertAttributeEquals("merge.reason", "complete");
        merged.assertAttributeNotExists("fragment.index");
    }

    @Test
    void gruposIntercaladosSaoJuntadosSeparadamente() {
        frag("A", 0, 2, "a0");
        frag("B", 0, 2, "b0");
        frag("B", 1, 2, "b1");
        frag("A", 1, 2, "a1");
        runner.run();

        List<MockFlowFile> merged = runner.getFlowFilesForRelationship(SafeMergeContent.REL_MERGED);
        assertEquals(2, merged.size());
        for (MockFlowFile m : merged) {
            String g = m.getAttribute("merge.group");
            m.assertContentEquals(g.toLowerCase() + "0" + g.toLowerCase() + "1");
        }
    }

    @Test
    void grupoQuebradoVaiParaIncompletePorTempoENaoTravaAFila() throws Exception {
        runner.setProperty(SafeMergeContent.MAX_BIN_AGE, "100 ms");
        frag("A", 0, 3, "a");
        frag("A", 2, 3, "c"); // o fragmento 1 nunca chega
        runner.run(1, false, true);
        runner.assertTransferCount(SafeMergeContent.REL_INCOMPLETE, 0);

        Thread.sleep(150);
        runner.run(1, false, false);

        runner.assertTransferCount(SafeMergeContent.REL_MERGED, 0);
        runner.assertTransferCount(SafeMergeContent.REL_INCOMPLETE, 2);
        MockFlowFile f = runner.getFlowFilesForRelationship(SafeMergeContent.REL_INCOMPLETE).get(0);
        f.assertAttributeEquals("merge.reason", "timeout");
        f.assertAttributeEquals("merge.count", "2");
        f.assertAttributeEquals("merge.expected", "3");
        f.assertAttributeEquals("merge.missing", "1");
        runner.assertQueueEmpty();
    }

    @Test
    void fragmentoAtrasadoDeGrupoDescartadoNaoAbreGrupoNovo() throws Exception {
        runner.setProperty(SafeMergeContent.MAX_BIN_AGE, "50 ms");
        frag("A", 0, 2, "a");
        runner.run(1, false, true);
        Thread.sleep(80);
        runner.run(1, false, false); // descarta por tempo

        frag("A", 1, 2, "b"); // chega atrasado
        runner.run(1, false, false);

        List<MockFlowFile> inc = runner.getFlowFilesForRelationship(SafeMergeContent.REL_INCOMPLETE);
        assertEquals(2, inc.size());
        inc.get(1).assertAttributeEquals("merge.reason", "late-fragment");
        runner.assertTransferCount(SafeMergeContent.REL_MERGED, 0);
        runner.assertQueueEmpty();
    }

    @Test
    void fragmentoComErroDescartaOGrupoNaHora() {
        runner.setProperty(SafeMergeContent.ABORT_CONDITION, "${erro:isEmpty():not()}");
        frag("A", 0, 3, "a");
        frag("A", 1, 3, "b", "erro", "HTTP 500 na API");
        runner.run(1, false, true);

        runner.assertTransferCount(SafeMergeContent.REL_INCOMPLETE, 2);
        runner.getFlowFilesForRelationship(SafeMergeContent.REL_INCOMPLETE)
                .forEach(f -> f.assertAttributeEquals("merge.reason", "aborted"));

        frag("A", 2, 3, "c"); // o resto do grupo também não fica preso
        runner.run(1, false, false);
        runner.assertTransferCount(SafeMergeContent.REL_INCOMPLETE, 3);
        runner.assertTransferCount(SafeMergeContent.REL_MERGED, 0);
    }

    @Test
    void marcadorDeFimFechaOGrupoSemFragmentCount() {
        runner.removeProperty(SafeMergeContent.EXPECTED_COUNT);
        runner.setProperty(SafeMergeContent.GROUP_ID, "${lote}");
        runner.setProperty(SafeMergeContent.ORDER, "${seq}");
        runner.setProperty(SafeMergeContent.END_MARKER, "${fim:equals('true')}");
        runner.setProperty(SafeMergeContent.MARKER_STRATEGY, "exclude");
        runner.setProperty(SafeMergeContent.HEADER, "<Lote>");
        runner.setProperty(SafeMergeContent.FOOTER, "</Lote>");
        Map<String, String> a = new HashMap<>();
        a.put("lote", "L1");
        a.put("seq", "1");
        runner.enqueue("<NF>1</NF>", a);
        Map<String, String> b = new HashMap<>(a);
        b.put("seq", "2");
        runner.enqueue("<NF>2</NF>", b);
        Map<String, String> end = new HashMap<>(a);
        end.put("seq", "3");
        end.put("fim", "true");
        runner.enqueue("FIM", end);
        runner.run();

        runner.assertTransferCount(SafeMergeContent.REL_MERGED, 1);
        MockFlowFile merged = runner.getFlowFilesForRelationship(SafeMergeContent.REL_MERGED).get(0);
        merged.assertContentEquals("<Lote><NF>1</NF><NF>2</NF></Lote>");
        merged.assertAttributeEquals("merge.reason", "marker");
        merged.assertAttributeEquals("merge.count", "2");
        runner.assertTransferCount(SafeMergeContent.REL_ORIGINAL, 3);
    }

    @Test
    void fragmentoDuplicadoVaiParaFailureEOGrupoContinua() {
        frag("A", 0, 2, "a");
        frag("A", 0, 2, "a-dup");
        frag("A", 1, 2, "b");
        runner.run();

        runner.assertTransferCount(SafeMergeContent.REL_FAILURE, 1);
        runner.getFlowFilesForRelationship(SafeMergeContent.REL_FAILURE).get(0)
                .assertAttributeExists("merge.error");
        runner.assertTransferCount(SafeMergeContent.REL_MERGED, 1);
        runner.getFlowFilesForRelationship(SafeMergeContent.REL_MERGED).get(0).assertContentEquals("ab");
    }

    @Test
    void semGrupoVaiParaFailure() {
        runner.enqueue("x");
        runner.run();
        runner.assertTransferCount(SafeMergeContent.REL_FAILURE, 1);
    }

    @Test
    void excessoDeFlowFilesRetidosLiberaOsGruposMaisAntigos() {
        runner.setProperty(SafeMergeContent.MAX_HELD, "3");
        frag("A", 0, 5, "a0");
        frag("A", 1, 5, "a1");
        frag("B", 0, 2, "b0");
        frag("C", 0, 2, "c0"); // passa de 3 retidos: A (mais antigo) é liberado
        runner.run(1, false, true);

        List<MockFlowFile> inc = runner.getFlowFilesForRelationship(SafeMergeContent.REL_INCOMPLETE);
        assertEquals(2, inc.size());
        inc.forEach(f -> {
            f.assertAttributeEquals("merge.group", "A");
            f.assertAttributeEquals("merge.reason", "evicted-flowfiles");
        });
        frag("B", 1, 2, "b1");
        runner.run(1, false, false);
        runner.getFlowFilesForRelationship(SafeMergeContent.REL_MERGED).get(0).assertContentEquals("b0b1");
    }

    @Test
    void excessoDeGruposAbertosLiberaOMaisAntigo() {
        runner.setProperty(SafeMergeContent.MAX_GROUPS, "2");
        frag("A", 0, 2, "a0");
        frag("B", 0, 2, "b0");
        frag("C", 0, 2, "c0");
        runner.run(1, false, true);

        runner.assertTransferCount(SafeMergeContent.REL_INCOMPLETE, 1);
        MockFlowFile f = runner.getFlowFilesForRelationship(SafeMergeContent.REL_INCOMPLETE).get(0);
        f.assertAttributeEquals("merge.group", "A");
        f.assertAttributeEquals("merge.reason", "evicted-groups");
    }

    @Test
    void formatoArrayJson() {
        runner.setProperty(SafeMergeContent.FORMAT, "json-array");
        frag("A", 1, 2, "{\"n\":2}");
        frag("A", 0, 2, "{\"n\":1}");
        runner.run();

        MockFlowFile merged = runner.getFlowFilesForRelationship(SafeMergeContent.REL_MERGED).get(0);
        merged.assertContentEquals("[{\"n\":1},{\"n\":2}]");
        merged.assertAttributeEquals("mime.type", "application/json");
    }

    @Test
    void maximoDeFragmentosFechaOGrupo() {
        runner.removeProperty(SafeMergeContent.EXPECTED_COUNT);
        runner.setProperty(SafeMergeContent.GROUP_ID, "${pedido}");
        runner.setProperty(SafeMergeContent.MAX_ENTRIES, "2");
        frag("A", 0, 99, "1");
        frag("A", 1, 99, "2");
        frag("A", 2, 99, "3");
        runner.run(1, false, true);

        runner.assertTransferCount(SafeMergeContent.REL_MERGED, 1);
        runner.getFlowFilesForRelationship(SafeMergeContent.REL_MERGED).get(0)
                .assertAttributeEquals("merge.reason", "max-entries");
    }

    @Test
    void pararOProcessorDevolveOsFragmentosParaAFila() {
        frag("A", 0, 3, "a");
        frag("A", 1, 3, "b");
        runner.run(); // roda e para

        runner.assertTransferCount(SafeMergeContent.REL_MERGED, 0);
        runner.assertTransferCount(SafeMergeContent.REL_INCOMPLETE, 0);
        assertEquals(2, runner.getQueueSize().getObjectCount());
    }
}
