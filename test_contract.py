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

        self.app = c.CssFloor()
        self.app.reviews = {}
        support = {k: dict(version_added=v) for k,v in
                   zip(c.ENGINES, ["84", "63", "14.1"])}
        c.source = lambda url: {"css":{"properties":{"gap":{"flex_context":{
            "__compat":{"support":support}}}}}}

    def test_revision(self):
        self.app.review("gap.flex_context", "[80,90,14]")
        self.app.review("gap.flex_context", "[110,110,17]")
        report = json.loads(self.app.latest("0xa", "gap.flex_context"))
        self.assertTrue(report["ready"])
        self.assertEqual(report["previous"], {"gap.flex_context":["chrome","safari"]})
        self.assertRaises(ValueError, self.app.review, "gap", "[10,20,30]")

    def test_ambiguous(self):
        for item in [True, False, "≤38", None, "preview"]:
            self.assertIsNone(c.threshold(dict(version_added=item)))
        self.assertIsNone(c.threshold([dict(version_added="12", prefix="x")]))
        self.assertFalse(c.audit({"a":[None,[1,0],[1,0]]},[5,5,5])["ready"])
        self.assertRaises(ValueError, c.audit, {}, [True,12,13])
