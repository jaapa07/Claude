# desenho único; 'canto' arredonda (ícone comum) e sem canto sangra até a borda (Apple e Android recortam)
P="M0 0L52-2C84-2 104 26 82 66L38 26Z"
def svg(canto=0, simples=False):
    A,Bc='#ff5a3c','#ffcf33'
    pas=''.join(f'<path d="{P}" fill="{A if i%2==0 else Bc}" transform="rotate({i*45})"/>' for i in range(8))
    # dobra de cada pá: um triângulo mais escuro dá volume de papel
    dob=''.join(f'<path d="M0 0L38 26L82 66C70 58 50 44 38 26Z" fill="#0b3440" opacity=".16" transform="rotate({i*45})"/><path d="M0 0L52-2C66-2 78 3 84 13L30 8Z" fill="#fff" opacity=".22" transform="rotate({i*45})"/>' for i in range(8))
    borda=''.join(f'<path d="{P}" transform="rotate({i*45})"/>' for i in range(8))
    raios=''.join(f'<path d="M256 226L{256+520*__import__("math").cos(a):.1f} {226+520*__import__("math").sin(a):.1f}L{256+520*__import__("math").cos(a+.14):.1f} {226+520*__import__("math").sin(a+.14):.1f}Z"/>' for a in [i*.3927+.1 for i in range(16)])
    paisagem='' if simples else '''
<path d="M-10 372L74 290 104 316 150 262 214 336 262 372Z" fill="#2b7f92"/><path d="M150 262L122 295 136 303 150 292 163 306 178 294Z" fill="#fff6e6"/>
<path d="M-10 366H522V420H-10Z" fill="#1fb0b4"/><path d="M-10 366H522V374H-10Z" fill="#8fe3d6" opacity=".7"/>
<path d="M300 380C350 352 430 346 522 366V420H300Z" fill="#f0d79e"/>'''
    return f'''<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 512 512"><defs>
<linearGradient id="c" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#0a4a58"/><stop offset=".55" stop-color="#14808d"/><stop offset=".75" stop-color="#5cc7bf"/></linearGradient>
<radialGradient id="l" cx=".5" cy=".44" r=".5"><stop offset="0" stop-color="#ffe9a8" stop-opacity=".75"/><stop offset=".55" stop-color="#7fd8cc" stop-opacity=".35"/><stop offset="1" stop-color="#7fd8cc" stop-opacity="0"/></radialGradient>
<clipPath id="r"><rect width="512" height="512" rx="{canto}"/></clipPath></defs>
<g clip-path="url(#r)"><rect width="512" height="512" fill="url(#c)"/><g fill="#fff6e6" opacity=".07">{raios}</g><rect width="512" height="512" fill="url(#l)"/>{paisagem}
<path d="M-10 424C60 372 150 366 262 392S430 420 522 392V522H-10Z" fill="#3f9d5a"/><path d="M-10 470C90 424 200 440 300 452S450 462 522 440V522H-10Z" fill="#23744a"/>
<path d="M246 226H266L272 446H240Z" fill="#4a271d"/><path d="M246 226H256V446H240Z" fill="#7a4632"/>
<g transform="translate(256 220) rotate(-9) scale(1.74)"><g transform="translate(3 6)" fill="#04252e" opacity=".38" stroke="#04252e" stroke-width="13" stroke-linejoin="round">{borda}</g><g fill="#fff6e6" stroke="#fff6e6" stroke-width="13" stroke-linejoin="round">{borda}</g>{pas}{dob}<circle r="17" fill="#0b3440"/><circle r="11.5" fill="#fff6e6"/></g></g></svg>'''
open('cheio.svg','w').write(svg()); open('canto.svg','w').write(svg(112)); open('mini.svg','w').write(svg(112,True))
