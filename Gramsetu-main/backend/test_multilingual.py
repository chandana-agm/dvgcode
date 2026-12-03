import asyncio
import sys
import os

sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
from routers.swar_setu import detect_language, query_database_for_answer
from database import init_db

async def test():
    await init_db()

    # 1. Kannada
    q_kn = "ಇಂದು ಆಲೂಗಡ್ಡೆ ಬೆಲೆ ಎಷ್ಟು?"
    lang_kn = detect_language(q_kn)
    res_kn = await query_database_for_answer(q_kn, lang_kn)
    print("Kannada Test:")
    print("  Query:", q_kn)
    print("  Language:", lang_kn)
    print("  Response:", res_kn["response"])
    assert lang_kn == "kn"
    assert "ಆಲೂಗಡ್ಡೆ" in res_kn["response"]

    # 2. Hindi
    q_hi = "आज आलू का भाव कितना है?"
    lang_hi = detect_language(q_hi)
    res_hi = await query_database_for_answer(q_hi, lang_hi)
    print("\nHindi Test:")
    print("  Query:", q_hi)
    print("  Language:", lang_hi)
    print("  Response:", res_hi["response"])
    assert lang_hi == "hi"
    assert "आलू" in res_hi["response"]

    # 3. English
    q_en = "What is today's potato price?"
    lang_en = detect_language(q_en)
    res_en = await query_database_for_answer(q_en, lang_en)
    print("\nEnglish Test:")
    print("  Query:", q_en)
    print("  Language:", lang_en)
    print("  Response:", res_en["response"])
    assert lang_en == "en"
    assert "potato" in res_en["response"].lower()

    # 4. Unknown query
    q_un = "Can astronauts plant crops on Mars?"
    lang_un = detect_language(q_un)
    res_un = await query_database_for_answer(q_un, lang_un)
    print("\nUnmatched Query Test:")
    print("  Query:", q_un)
    print("  Response:", res_un["response"])
    assert res_un["found"] is False
    assert "could not find verified information" in res_un["response"]

    print("\nALL MULTILINGUAL DATABASE CHATBOT TESTS PASSED SUCCESSFULLY!")

if __name__ == "__main__":
    asyncio.run(test())
