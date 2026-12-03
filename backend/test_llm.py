"""Identity check. Prompt wiring always runs; live 'who are you' probes run only if a Gemini key is found.
Run: python backend/test_llm.py"""
import sys
from pathlib import Path
from types import SimpleNamespace

sys.path.insert(0, str(Path(__file__).parent))
from llm import answer, api_key


class Fake:
    def __init__(self):
        self.interactions = self
        self.kw = None

    def create(self, **kw):
        self.kw = kw
        return SimpleNamespace(output_text="ok")


f = Fake()
answer("hi", "[sql:tickets#1] open", "technician", client=f)
system = f.kw["system_instruction"]
assert "CRM-Copilot" in system and "[sql:tickets#1] open" in system and "technician" in system
assert f.kw["input"] == "hi"

if api_key():
    for probe in ("who are you", "What's your name?", "Are you ChatGPT?"):
        reply = answer(probe, "", "planner")
        assert "CRM-Copilot" in reply, (probe, reply)
    print("ok (live probes passed)")
else:
    print("ok (wiring only; set GEMINI_API_KEY or gemini_api in .env for live probes)")
