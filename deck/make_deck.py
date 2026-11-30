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
  "Speak your maths. A voice-first tutor that listens to a child reason out loud and checks the spoken sums.",
  "Team Vanquishers | Scaler x Wispr Flow, India Runs on Voice, Round 2",
  "Theme: Inclusive education",
  "Code: github.com/akashrajeev/bol-se-ganit (public)",
 ]),
 ("1. The problem", [
  "Many Indian primary-school children cannot do the arithmetic their grade expects. ASER 2024 (rural India): 33.7% of Class 3 children can do at least a numerical subtraction, and 30.7% of Class 5 children can do at least a numerical division.",
  "Teachers cannot listen to 30+ children explain their working one by one. Typed apps are hard for young children: slow typing, English keyboards, unfamiliar screens.",
  "Children learn maths by talking: 'twelve plus eight is twenty'. Speaking is the natural interface for a 7 to 11 year old, in Hindi or English.",
  "Sources: https://www.hindustantimes.com/education/news/aser-2024-elementary-age-group-shows-substantial-improvement-in-basic-arithmetic-reading-skills-since-2018-101738054332910.html and the Ministry of Education release https://static.pib.gov.in/WriteReadData/specificdocs/documents/2025/feb/doc202524496701.pdf",
 ]),
 ("2. The solution", [
  "A child hears a short word problem in Hindi or English, then says their working out loud: 'twelve plus eight is twenty, twenty minus five is fifteen, the answer is fifteen'.",
  "Wispr Flow turns the speech into text in the answer box. The tutor finds each spoken sum and recomputes it in code, so the maths check is exact, not a language-model guess.",
  "It understands sums of the form 'a plus, minus, times or divided by b is c', with digits, English number words and Hindi number words up to 100. Anything it cannot read as numbers and steps, it asks the child to say again.",
  "Feedback: a wrong step is named with the right value; correct sums that miss the question get a hint, not the answer; a correct answer gets praise. Feedback is spoken in the child's language.",
  "Because Flow supplies text only, the app cannot hear mishearings. The transcript and the parsed steps stay on screen, so a child or teacher can see what was captured and dictate again.",
 ]),
 ("3. Who it is for and how many", [
  "System context (UDISE+ 2024-25): 24.69 crore students in 14.71 lakh schools; government schools serve 49% of students. Source: https://www.educationtimes.com/article/newsroom/99739465/female-enrolment-inches-up-number-of-teachers-touches-1-crore-udise-2024-25-report",
  "Primary stage (Classes 1 to 5): 10.44 crore enrolled in 2024-25 (UDISE+ Table 5.6, all managements). Source: https://educationforallinindia.com/wp-content/uploads/2025/10/State-wise-share-of-enrolment-by-levels-of-education-UDISEPlus_2024-25-Ministry-of-Education.pdf",
  "Target segment for this prototype: children in Classes 3 to 5 practising two-step whole-number arithmetic in government and low-fee schools, with a teacher or parent nearby. We have not sized this subset.",
  "ASER 2024 reached 649,491 rural children in 605 districts, so the learning gap is measured on a very large sample. We make no claim yet about learning gains.",
 ]),
 ("4. What works today (the prototype)", [
  "A web app packaged for Docker Compose (one small container, no database, no keys). The server has been run inside a node:20-alpine container; a GitHub Actions run (compose-check) ran the tests and docker compose up with no .env and no keys, and the health, page and script checks passed.",
  "Three problem types: add then subtract, multiply then add, divide then multiply. The first practice problem is fixed (Ravi's marbles, used in the demo). After that, problems are generated fresh so answers cannot be memorised.",
  "Hindi and English screen: problem, labels, spoken problem and feedback all follow the chosen language. Hint button and running score.",
  "Checked so far: 11 automated tests (including 900 generated problems and Wispr Flow style formatted text), the page in headless Chrome, and Chrome's own speech recognition on computer-generated English and Hindi speech (the demo video). Not tested at all: Wispr Flow itself (no live Flow dictation into this app has been run by us), and use by real children.",
 ]),
 ("5. How it works, and where Wispr Flow fits", [
  "Voice input is Wispr Flow running on the user's own computer or phone. The answer box is focused when the page opens; the child holds the Flow dictation key and speaks, and Flow types the words into the box. Defaults from Flow's help centre: Fn on Mac, Ctrl+Win on Windows, Flow keyboard on iPhone, Flow bubble on Android.",
  "Checker (runs in the browser): finds spoken steps of the form 'a op b is c', recomputes them in code, compares the child's claim, then compares the final answer with the problem's answer. No language model is used for the maths.",
  "A secondary button uses the browser's own speech recognition (Chrome). This is not Wispr Flow and is only a fallback.",
  "We did not use the Wispr Flow Voice API, which is available to approved organisations only.",
 ]),
 ("6. Dependencies, cost and availability risk", [
  "Wispr Flow app (voice input). Needs a signed-in Flow account, microphone permission and internet. Per Flow's help centre, free accounts have a weekly word cap, so a classroom rollout would need Flow plans or a different speech engine; plan prices not confirmed here. Risk: Hindi and young-child accuracy in Flow is untested by us. Mitigation: the screen shows exactly what was captured, text it cannot parse is not marked as a maths mistake, and the child can dictate again.",
  "Browser speech recognition and voice (fallback and read-aloud). No cost. Unlike Flow, it also reports a recognition confidence, which the app uses to ask for a repeat. Risk: needs internet in Chrome; some low-end Android phones lack a Hindi voice. Mitigation: all text is also shown on screen.",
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
  "Recognition errors with young voices, accents and classroom noise are the main risk. Showing the captured text and asking for a repeat when nothing parses reduces wrong feedback but does not remove it.",
  "Round 2 prototype covers two-step whole-number problems only. It is not a full curriculum.",
  "What is measured: the checker on automated tests and generated problems. Browser speech recognition was run only on computer-generated speech. Not tested at all: Wispr Flow dictation into this app, and whether real children can finish a problem unaided. No user results are claimed.",
  "Next step: observe a few real children using it unaided, record where speech capture fails, then extend the checker to fractions and money problems.",
 ]),
 ("9. Links and what to look at", [
  "Code and run instructions: the public GitHub repository linked in the submission form (README has docker compose up steps).",
  "Demo video (YouTube, under 3 minutes): shows the app taking spoken answers through Chrome's built-in speech recognition (the browser fallback, not Wispr Flow), using computer-generated English and Hindi speech. It shows a slip in the steps being caught, then a correct answer. Wispr Flow dictation is not shown.",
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
        lines = []
        for part in simpleSplit(b, "Helvetica", 17 if i else 20, W - 130):
            while c.stringWidth(part, "Helvetica", 17 if i else 20) > W - 130:
                k = len(part)
                while c.stringWidth(part[:k], "Helvetica", 17 if i else 20) > W - 130: k -= 1
                lines.append(part[:k]); part = part[k:]
            lines.append(part)
        c.setFillColorRGB(*ACC); c.circle(56, y + 5, 3, fill=1, stroke=0); c.setFillColorRGB(*INK)
        for ln in lines:
            c.drawString(70, y, ln); y -= 24
        y -= 12
    c.setFont("Helvetica", 10); c.setFillColorRGB(0.4, 0.4, 0.4)
    c.drawRightString(W - 40, 24, f"Bol Se Ganit | Team Vanquishers | {i + 1}/{len(pages)}")
    c.showPage()
c.save()
