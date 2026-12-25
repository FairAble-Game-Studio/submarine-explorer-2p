#!/usr/bin/env python3
import os, glob
D = os.path.dirname(os.path.abspath(__file__)) + '/'
rd = lambda f: open(D + f, encoding='utf-8').read()
t = rd('00_three.r160.js'); assert t.startswith('0,\n')
js = ''.join(rd(os.path.basename(f)) for f in sorted(glob.glob(D + '0[1-9]_*.js')) + sorted(glob.glob(D + '10_*.js')) + sorted(glob.glob(D + '11_*.js')))
open(D + '../index.html', 'w', encoding='utf-8').write(rd('head.html') + '<script>\n' + t + '\n</script>\n<script>\n' + js + '\n</script>\n</body>\n</html>\n')
print('built', os.path.getsize(D + '../index.html'))
