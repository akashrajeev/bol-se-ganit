from reportlab.lib.pagesizes import landscape, A4
from reportlab.pdfgen import canvas
from reportlab.lib.utils import simpleSplit

W, H = landscape(A4)
INK = (0.106, 0.106, 0.184)
ACC = (0.894, 0.341, 0.18)
BG = (1, 0.973, 0.906)

REPO = "https://github.com/akashrajeev/bol-se-ganit"

pages = [
 ("Bol Se Ganit", [
  "Speak your maths. A voice-first tutor that listens to a child reason out loud and checks every step.",
  "Team Vanquishers | Scaler x Wispr Flow, India Runs on Voice, Round 2",
  "Theme: Inclusive education",
  "Code: " + REPO,
 ]),
 ("1. The problem", [
  "Many Indian primary-school children cannot do the arithmetic their grade expects. ASER 2024 (rural India): only 33.7% of Class 3 children can do at least a numerical subtraction, and only 30.7% of Class 5 children can do at least a numerical division.",
  "Teachers cannot listen to 30+ children explain their working one by one. Typed apps fail young children: slow typing, English keyboards, unfamiliar screens.",
  "Children learn maths by talking: 'twelve plus eight is twenty'. Speaking is the natural interface for a 7 to 11 year old, in Hindi or English.",
  "Sources: ASER 2024 via Hindustan Times (hindustantimes.com, Jan 2025) and Ministry of Education PIB release, 4 Feb 2025.",
 ]),
 ("2. The solution", [
  "A child hears a short word problem read aloud in Hindi or English, then answers by speaking their steps and final answer.",
  "Wispr Flow turns the child's speech into text in the answer box. The tutor finds each spoken sum and recomputes it in code. It never guesses the maths with a language model.",
  "It tells apart three situations: (1) speech not understood or low confidence, so it asks the child to repeat; (2) an arithmetic slip, so it names the exact step; (3) correct sums but wrong approach, so it gives a hint without the answer.",
  "Feedback is spoken back in the child's language. No typing is needed for the main task.",
 ]),
 ("3. Who it is for and how many", [
  "Primary-stage children (about ages 6 to 11) in government and low-fee private schools, plus parents helping at home on a shared phone.",
  "Scale of the school system: UDISE+ 2024-25 reports 24.69 crore students in 14.71 lakh schools (Education Times, Indian Express, Aug 2025). Primary grades are the first target; we have not computed the exact primary share here.",
  "ASER 2024 reached 649,491 rural children in 605 districts, so the gap this tool targets is measured on a very large sample.",
  "We make no claim yet about learning gains. A pilot is needed to measure them.",
 ]),
 ("4. What works today (the prototype)", [
  "A web app, served by a tiny Node server with no external packages. docker compose up starts it and shows the main screen with no .env file or keys.",
  "Three problem types: add then subtract, multiply then add, divide then multiply. Problems are generated fresh so answers cannot be memorised.",
  "Understands digits, English number words (including twenty-five), romanized Hindi and Devanagari Hindi numbers up to 100.",
  "Hindi and English screen: problem, labels, spoken problem and feedback all follow the chosen language. Hint button and running score.",
  "Checked so far: 11 automated tests (including 900 generated problems and Wispr Flow style formatted text), the page in headless Chrome, and the server inside a node:20-alpine container.",
 ]),
 ("5. How it works, and where Wispr Flow fits", [
  "Voice input is Wispr Flow running on the user's own computer or phone. The answer box is focused when the page opens; the child holds the Flow dictation key and speaks, and Flow types the words into the box. Defaults from Flow's help centre: Fn on Mac, Ctrl+Win on Windows, Flow keyboard on iPhone, Flow bubble on Android.",
  "Checker (runs in the browser): finds each spoken step such as 'a op b is c', recomputes it in code, compares the child's claim, then compares the final answer with the problem's answer. No language model is used for the maths.",
  "A secondary button uses the browser's own speech recognition (Chrome). This is not Wispr Flow and is only a fallback.",
  "We did not use the Wispr Flow Voice API, which is available to approved organisations only.",
 ]),
 ("6. Third-party dependencies, cost and availability risk", [
  "Wispr Flow app (voice input). Needs a signed-in Flow account, microphone permission and internet. Per Flow's help centre, free accounts have a weekly word cap, so a classroom rollout would need Flow plans or a different speech engine; plan prices not confirmed here. Risk: Hindi and young-child accuracy in Flow is untested by us. Mitigation: the checker keeps unclear speech separate from maths mistakes and asks the child to repeat.",
  "Browser speech recognition and voice (fallback and read-aloud). No cost. Risk: needs internet in Chrome; some low-end Android phones lack a Hindi voice. Mitigation: all text is also shown on screen.",
  "Hosting: static files plus a tiny Node server. No database, no accounts, no stored audio or child data.",
  "No paid APIs, no language-model calls and no API keys are used.",
 ]),
 ("7. Go-to-market", [
  "Start with teachers, not parents. Offer a free classroom pilot: 60 to 80 children and two teachers for four weeks, on one shared phone or tablet per group.",
  "Reach schools through education NGOs and teacher communities that already run foundational-numeracy programmes, then through state education departments once outcomes are measured.",
  "Measure before scaling: accuracy of spoken-step capture, children completing 5 problems per session, and a short before-and-after arithmetic check by the teacher. These are targets, not results.",
  "Later: more problem types, more languages, teacher dashboard of common mistakes, offline-friendly mode.",
 ]),
 ("8. Risks and honest limits", [
  "Recognition errors with young voices, accents and classroom noise are the main risk. The confidence check and repeat prompt reduce wrong feedback but do not remove it.",
  "Round 2 prototype covers two-step whole-number problems only. It is not a full curriculum.",
  "What is measured: the checker on automated tests and generated problems. What is not yet measured: accuracy of Wispr Flow dictation on children's Hindi and English, and whether real children can finish a problem unaided. No user results are claimed.",
  "Next step: observe a few real children using it unaided, record where speech capture fails, then extend the checker to fractions and money problems.",
 ]),
 ("9. Links and what to look at", [
  "Code and run instructions: " + REPO + " (README has docker compose up steps).",
  "Demo video (YouTube, under 3 minutes): shows the app being used by voice through Wispr Flow, a correct answer, and an arithmetic slip being caught.",
  "Everything in this deck matches the code: same checker, same three outcomes, same dependency list.",
 ]),
]

c = canvas.Canvas("/home/sandbox/bol/deck/Bol_Se_Ganit_Pitch_Deck.pdf", pagesize=(W, H))
c.setTitle("Bol Se Ganit - Pitch Deck"); c.setAuthor("Team Vanquishers")
for i, (title, bullets) in enumerate(pages):
    c.setFillColorRGB(*BG); c.rect(0, 0, W, H, fill=1, stroke=0)
    c.setFillColorRGB(*ACC); c.rect(0, H - 14, W, 14, fill=1, stroke=0)
    c.setFillColorRGB(*INK)
    c.setFont("Helvetica-Bold", 34 if i else 56)
    c.drawString(50, H - 90 if i else H - 200, title)
    y = H - 140 if i else H - 260
    c.setFont("Helvetica", 17 if i else 20)
    for b in bullets:
        lines = simpleSplit(b, "Helvetica", 17 if i else 20, W - 130)
        c.setFillColorRGB(*ACC); c.circle(56, y + 5, 3, fill=1, stroke=0); c.setFillColorRGB(*INK)
        for ln in lines:
            c.drawString(70, y, ln); y -= 24
        y -= 12
    c.setFont("Helvetica", 10); c.setFillColorRGB(0.4, 0.4, 0.4)
    c.drawRightString(W - 40, 24, f"Bol Se Ganit | Team Vanquishers | {i + 1}/{len(pages)}")
    c.showPage()
c.save()
