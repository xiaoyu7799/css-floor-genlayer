"""Offline contract tests. Emulates storage and two identical web reads, not GenVM."""
import json
import sys
import unittest
from types import SimpleNamespace as NS
from unittest.mock import patch


def agree(fn):
    a, b = fn(), fn()
    if a != b:
        raise ValueError("disagreement")
    return a


def identity(fn):
    return fn


sender = NS(as_hex="0xA")
gl = NS(Contract=object, UserError=ValueError, message=NS(sender_address=sender),
        eq_principle=NS(strict_eq=agree), public=NS(write=identity, view=identity),
        nondet=NS(web=NS()))
with patch.dict(sys.modules, {"genlayer": NS(gl=gl, TreeMap=dict, u256=int)}):
    import contract as c


class Tests(unittest.TestCase):
    def setUp(self):
        sender.as_hex = "0xA"
        self.app=c.CssFloor()
        self.app.reviews={}
        support={k:dict(version_added=v) for k,v in zip(c.ENGINES,["84","63","14.1"])}
        mdn={"css":{"properties":{"gap":{"flex_context":{"__compat":{"support":support}}}}}}
        can={"stats":{"chrome":{"80":"n","110":"y"},"firefox":{"90":"y"},"safari":{"17.0":"y"}}}
        c.source=lambda url: can if url==c.CAN else mdn
        gl.nondet.exec_prompt=lambda *a,**kw:dict(mode="NATIVE_ONLY")

    def test_revisions(self):
        for floors in ["[80,90,17]","[110,90,17]"]:
            self.app.review(".row{display:flex;gap:12px}",floors)
        first=json.loads(self.app.latest("0xA","1"))
        self.assertEqual(first["status"],"SUPERSEDED")
        self.assertEqual(first["original"],"FALLBACK_REQUIRED")
        self.assertEqual(json.loads(self.app.latest("0xa",""))["status"],"APPROVED")

    def test_conflict(self):
        self.assertEqual(c.decide({"x":[None,True,False]},"SAFE"),"DISPUTED")
        self.assertEqual(c.decide({"x":[None,None,False]},"SAFE"),"INSUFFICIENT_EVIDENCE")

    def test_semantics(self):
        self.assertEqual(c.decide({"x":[None,False,False]},"SAFE"),"APPROVED")
        self.assertEqual(c.decide({"x":[None,True,True]},"BROKEN"),"FALLBACK_REQUIRED")

    def test_support(self):
        for item in [dict(version_added="≤38"),dict(version_added="12",prefix="x"),None]:
            self.assertIsNone(c.threshold(item))
        self.assertRaises(ValueError,self.app.review,".row{display:flex}","[true,2,3]")
