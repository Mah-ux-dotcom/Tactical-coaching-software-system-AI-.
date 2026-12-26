"""Joins the engine, the screen code and the page into one file: game/index.html"""
import pathlib
g=pathlib.Path(__file__).resolve().parent.parent/'game'
h=(g/'page.html').read_text()
for tag,f in (('/*ENGINE*/','engine.js'),('/*UI*/','ui.js')):
    code=(g/f).read_text(); assert '</script' not in code and h.count(tag)==1; h=h.replace(tag,code)
(g/'index.html').write_text(h); print(len(h)//1024,'KB')
