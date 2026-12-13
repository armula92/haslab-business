"""책 쪽 입체 목업(images/book-mockup.webp)을 만든다.
원고 저장소 happy-space-book의 표지 목업 렌더러(render_mockups_5.py)로 1번 시안(book-trade.pdf 1쪽)과 책등(spines_5.pdf 1쪽)을 세워 놓은 책으로 굽고, 배경은 투명하게 둔다.
Playwright, pymupdf가 있는 Python 3.13으로 실행: /Library/Frameworks/Python.framework/Versions/3.13/bin/python3 tools/make_book_mockup.py
"""
import sys
sys.path.insert(0,str(__import__('pathlib').Path.home()/'Documents/armula/happy-space-book/layout'))
import render_mockups_5 as M, pymupdf
from PIL import Image
c=M.pymupdf.open(str(M.OUT/'book-trade.pdf'))[0].get_pixmap(dpi=300)
cover=Image.frombytes('RGB',[c.width,c.height],c.samples)
s=pymupdf.open(str(M.WORK/'spines_5.pdf'))[0].get_pixmap(dpi=300)
spine=Image.frombytes('RGB',[s.width,s.height],s.samples)
st=M.render_standing_3d_book(cover,spine,out_w=1700,out_h=2324)
bb=st.getchannel('A').point(lambda a:255 if a>6 else 0).getbbox(); st=st.crop(bb)
out=str(__import__('pathlib').Path(__file__).resolve().parent.parent/'images'/'book-mockup.webp')
st.save(out,quality=88,method=6); print(st.size, bb)
