# SafeSpace Policy

**Version 1.2**  
**Last updated: October 2026**

## English

## 1. What SafeSpace Is and Is Not

SafeSpace is an independent school-project web application focused on youth wellbeing and awareness. Depending on the current version, it can provide wellbeing assessments, PHQ-9-style screening, assessment history for signed-in users, mood check-ins, breathing, grounding, worry-release and ambient-sound tools, a Community, resources and hotline information, authentication, contact/support requests, and administrative moderation. SafeSpace is not a hospital, clinic, therapist, doctor, emergency service, clinical monitoring system, or replacement for professional care. It does not provide medical diagnosis, treatment plans, emergency dispatch, guaranteed crisis intervention, or guaranteed correct automated results. The school is not the owner, operator, publisher, or endorser of SafeSpace.

## 2. Who This Policy Applies To and Voluntary Use

This policy applies when you create an account, sign in, use an authenticated feature, or otherwise use SafeSpace. Using SafeSpace is voluntary. Feature-specific policies also apply: the Assessment Policy covers assessments and related processing, and the Community Policy covers Community participation. SafeSpace is designed with young people in mind. Young users should avoid unnecessary personal disclosure and consider involving a parent, guardian, teacher, school counselor, healthcare professional, or another trusted adult when they need help understanding a result, privacy issue, or difficult situation. You must be at least 13 years old to create a SafeSpace account. Users under 13 may not create an account. Whether parent/guardian authorization is required for users aged 13–19 before processing sensitive wellbeing data needs legal review; SafeSpace does not currently provide a verified parental-consent flow.

## 3. Account Creation and Sign-In

SafeSpace currently supports email/password registration and Google-based authentication. Credentials are sent to the authentication service used by the project. SafeSpace applies a client-side password policy and breached-password screening before registration, but client-side checks are not a replacement for server-side authentication protections. Do not reuse an important password or share it. Google sign-in can use Google's authentication services and information needed to establish a SafeSpace session. SafeSpace does not receive your Google password through the normal OAuth/ID-token flow. Email verification and password-reset flows may be provided. Verification codes, reset links, sessions, and authentication tokens are security-sensitive.

## 4. Account Responsibility

You are responsible for protecting access to your account and authentication methods. Do not intentionally share credentials, use another person's account, impersonate another person, or bypass authentication or account restrictions. If you believe your account was accessed without permission, stop using the affected session and use the available account/support process. Authentication, database permissions, and server-side controls are separate from what is visible in the frontend.

## 5. Information Associated With Your Account

Depending on the features you use, your account may be associated with authentication information, profile information, assessment history, Community activity, reports, contact/support requests, and other records needed by the application. Not every feature creates every type of record. Legal basis: account data — contractual necessity; wellbeing/assessment data — explicit consent; Community content — consent for user-submitted content; reports and moderation records — legitimate interest; technical/security data — legitimate interest. Wellbeing and mental-health information is treated as sensitive personal data for this policy. Where explicit consent is required, SafeSpace must obtain it through a separate, clear, unticked consent control.

## 6. Assessment and Wellbeing Data

Assessment answers, age, nationality, screening results, risk-related values, generated summaries, recommendations, and related history can contain sensitive wellbeing information. For new signed-in submissions, answers are sent to the authenticated analysis function and may be processed by configured AI providers, but only score/category and operational metadata are saved in the `assessments` table. Full result details may be cached in browser localStorage (up to 20 entries) to display results on that device; this can be visible to someone with access to an unlocked or shared browser profile. Signed-in History reads only score metadata from the database. Guest assessment is calculated locally. The latest guest result and unfinished draft can be kept in this tab’s session storage. Settings can clear local results, drafts, guest moods, goals and pending score links across this browser profile. This keeps account records and previously shared scores intact. Persistent guest history is not implemented and new guest results are not written to `guest_assessments`. Legacy/admin-managed guest records may exist, but authenticated Data API reads are restricted to score metadata and RLS limits rows to administrators. Guest use is not complete internet anonymity. Assessment information is not ordinary public Community content.

## 7. AI-Assisted Processing and Cross-Border Processing

The main assessment can use automated analysis. The documented flow can try OpenAI, use Google Gemini as a fallback when configured, and use local fallback logic when remote AI is unavailable. AI may generate summaries, recommendations, categories, risk-related values, explanations, trends, or other supportive information. AI is an assistive component, not an authority. It can misunderstand language, context, cultural meaning, sarcasm, incomplete answers, or circumstances that were never provided. OpenAI, Google Gemini, Google sign-in, Supabase, and GitHub Pages may process information outside Thailand. SafeSpace relies on the providers' standard contractual safeguards and does not claim third-party processing is risk-free.

## 8. Self-Care Tools and Mood Check-ins

SafeSpace can provide breathing exercises, grounding, worry-release tools, mood check-ins, and an ambient sound mixer. These are general wellbeing tools. They are optional and are not medical treatment. A mood check-in is not a clinical measurement, continuous monitoring system, prediction of future mental health, or diagnosis. If a tool makes you uncomfortable, stop using it and seek appropriate real-world support when needed.

## 9. Community

The Community allows users to read and, when authenticated and permitted, share wellbeing-related experiences and discussions. Guests can read Community content but must sign in before posting or commenting. Ordinary users can currently make up to two successful non-announcement posts within a rolling 30-minute window; an administrator announcement path also exists. Community content is user-generated and is not automatically accurate, professional, private, or endorsed. Users must not bully, harass, discriminate, impersonate, expose private information, spam, deliberately mislead others, or otherwise violate the Community Policy.

Community translation runs only when a reader requests it. If the browser has a ready on-device translator, it translates the post on the device. Otherwise, SafeSpace sends the post text in segments to MyMemory. MyMemory's terms say it keeps submitted segments long term.

## 10. Privacy, Security, and Technical Infrastructure

Only provide information reasonably necessary for the feature you are using. Do not submit passwords, one-time codes, payment information, government identification numbers, exact home addresses, private credentials, or another person's confidential information. SafeSpace uses Supabase Auth, Supabase Postgres, Supabase Row Level Security, Supabase Realtime, Supabase Edge Functions, and GitHub Pages for the frontend, alongside server-side/database controls, validation, request limits, authenticated AI functions, and browser security controls. These measures reduce realistic risks but do not guarantee perfect security. The current browser security documentation notes that CSP is implemented as a meta tag rather than an HTTP response header. SafeSpace documents known limitations internally and works to fix them; the current version should not be assumed to be free of security weaknesses.

## 11. PDPA, Data Rights, Retention, Transfers, Minors, and Privacy Contact

SafeSpace aims to process information according to the purposes presented to users and to minimise unnecessary collection. Subject to applicable law and relevant conditions, you may request access, a copy/portability, correction, deletion, objection, restriction, and withdrawal of consent where processing is based on consent. Privacy contact: safespacect@gmail.com. Retention placeholders: assessment records [until user deletes or account is deleted]; contact/support requests [retention period not verified]; server/security logs [retention period depends on current provider plan/settings and has not been re-verified]; Community posts [until deleted by user or moderation]. SafeSpace should not promise immediate removal from every backup, cache, log, or technical system unless verified. The current frontend configures Supabase Auth to persist sessions in browser localStorage and no analytics integration was identified in the inspected application code. SafeSpace does not intentionally set first-party cookies; Google sign-in or hosting infrastructure may use provider-controlled cookies. This describes the inspected configuration, not a guarantee about every browser or third-party request. You have the right to complain to the Thai Personal Data Protection Committee (PDPC) at pdpc.or.th if you believe your personal data has been mishandled.

## 12. Emergency Support, Policy Changes, and Final Reminder

Thailand emergency support: 1669 — medical emergency; 1323 — Department of Mental Health hotline; 1300 — MSDHS social assistance line, especially for children and young people. SafeSpace cannot monitor you in real time, dispatch emergency responders, guarantee that a message will be seen immediately, or guarantee that AI will recognise an urgent situation. Version 1.2 — October 2026. SafeSpace may update this policy when features, data processing, security behaviour, or rules materially change. Before account creation or sign-in, users must receive an opportunity to review the policy. Consent boxes must not be pre-ticked, and accepting and declining should be presented clearly and comparably.


## 13. Signup Choices: Policy, Date of Birth, and Score Sharing

During account creation, users first choose Google sign-in or email registration, then review the SafeSpace Policy in a popup and must accept the required policy and sensitive-data consent checks before continuing. Registration asks for a unique username and date of birth. The username is used for Community posts and comments unless the user selects the anonymous option. The full birthdate is stored in the private account profile so it does not need to be entered again at each sign-in; administrators can see usernames in the user dashboard, but cannot view full birthdates. Full birthdates are stored in a separate private table readable only by the account owner. Users can review and edit these details in Settings. Username changes are limited to once every 30 days, and birthdate changes to once every 365 days. The app warns users before changing either value; a birthdate change can make age-based assessments and historical age-related features inconsistent. Users must be at least 13 years old to create an account. Signup also requires an explicit Yes or No choice about sharing assessment risk scores with SafeSpace administrators. Sharing is off unless the user chooses Yes. If enabled, the preference covers risk scores and risk levels only, not assessment answers or written responses, and can be changed later in Sharing Preferences. The preference is held temporarily in the browser session while authentication completes and is saved to the user's sharing-preferences record only after a signed-in session is available. If saving fails, the preference may not be applied; users should check Sharing Preferences rather than assume their choice was saved. A user can decline the policy or required consent and stop signup.

## 14. Mood Check-ins and Account Storage

Mood Check-ins let users select a mood and an optional contributing factor. For signed-in users, the current feature saves the daily mood and factor to the Supabase mood_checkins table associated with their account, and loads recent entries to show the check-in history. For guests, the feature uses browser localStorage instead. Local browser data may be visible to someone who can access the same browser profile or device. Mood entries are wellbeing information; they are not clinical measurements, continuous monitoring, or diagnoses. The current signed-in implementation loads up to 365 days of check-in records for display. The exact long-term retention and backup deletion period has not been independently verified, so SafeSpace does not promise immediate removal from every backup or log.

## 15. Administrator Access and Sharing Controls

Administrators have application-management functions that can include account administration, Community moderation, reports, contact requests, and resource management. Assessment score access is handled separately from general moderation: signed-in assessment scores and risk levels are provided to administrators through a restricted sharing flow, and a user's Yes choice is intended to enable this sharing. Assessment answers and written responses are not included in the score-sharing preference or the admin shared-score view. Database permissions and server-side checks are intended to restrict access, but they do not make the service risk-free. Do not assume an administrator can view all information, or that a displayed setting guarantees every historical or cached copy has been erased; use Sharing Preferences and the privacy contact for questions or requests.

## ไทย

## 1. SafeSpace คืออะไรและไม่ใช่อะไร

SafeSpace เป็นเว็บแอปอิสระที่เริ่มจากโครงการโรงเรียน เน้นสุขภาวะและการตระหนักรู้ของเยาวชน โดยขึ้นอยู่กับเวอร์ชันปัจจุบัน อาจมีแบบประเมินสุขภาวะ การคัดกรองรูปแบบ PHQ-9 ประวัติแบบประเมินสำหรับผู้ที่เข้าสู่ระบบ การเช็กอินอารมณ์ เครื่องมือหายใจ ผ่อนคลาย ปล่อยความกังวล เสียงบรรยากาศ ชุมชน แหล่งข้อมูลและสายด่วน ระบบบัญชี การติดต่อ และการดูแลโดยผู้ดูแล SafeSpace ไม่ใช่โรงพยาบาล คลินิก นักบำบัด แพทย์ บริการฉุกเฉิน ระบบติดตามทางคลินิก หรือสิ่งทดแทนการดูแลจากผู้เชี่ยวชาญ โรงเรียนไม่ใช่เจ้าของ ผู้ดำเนินการ ผู้เผยแพร่ หรือผู้รับรอง SafeSpace

## 2. นโยบายนี้ใช้กับใครและการใช้งานโดยสมัครใจ

นโยบายนี้ใช้เมื่อคุณสร้างบัญชี เข้าสู่ระบบ ใช้ฟีเจอร์ที่ต้องยืนยันตัวตน หรือใช้ SafeSpace ในรูปแบบอื่น การใช้ SafeSpace เป็นไปโดยสมัครใจ โดยมี Assessment Policy สำหรับแบบประเมินและ Community Policy สำหรับชุมชน SafeSpace ออกแบบโดยคำนึงถึงเยาวชน ผู้ใช้อายุน้อยควรหลีกเลี่ยงการเปิดเผยข้อมูลส่วนตัวที่ไม่จำเป็น และอาจปรึกษาผู้ปกครอง ครู ที่ปรึกษา บุคลากรทางสุขภาพ หรือผู้ใหญ่ที่ไว้ใจได้เมื่อจำเป็น คุณต้องมีอายุอย่างน้อย 13 ปีจึงจะสร้างบัญชี SafeSpace ได้ ผู้ที่อายุต่ำกว่า 13 ปีไม่สามารถสร้างบัญชีได้ ทั้งนี้ ต้องตรวจสอบทางกฎหมายว่าผู้ใช้อายุ 13–19 ปีจำเป็นต้องได้รับความยินยอมจากผู้ปกครองก่อนประมวลผลข้อมูลสุขภาวะที่ละเอียดอ่อนหรือไม่ ปัจจุบัน SafeSpace ยังไม่มีระบบยืนยันความยินยอมจากผู้ปกครอง

## 3. การสร้างบัญชีและการเข้าสู่ระบบ

ปัจจุบัน SafeSpace รองรับการสมัครด้วยอีเมล/รหัสผ่านและการยืนยันตัวตนด้วย Google ข้อมูลสำหรับการยืนยันตัวตนจะถูกส่งไปยังบริการยืนยันตัวตนของโครงการ SafeSpace มีการตรวจสอบรหัสผ่านฝั่งไคลเอนต์และตรวจสอบรหัสผ่านที่เคยรั่วไหล แต่ไม่ใช่สิ่งทดแทนการป้องกันฝั่งเซิร์ฟเวอร์ Google sign-in อาจใช้บริการของ Google และข้อมูลที่จำเป็นต่อการสร้างเซสชัน SafeSpace โดยปกติ SafeSpace ไม่ได้รับรหัสผ่าน Google ของคุณผ่าน OAuth/ID-token การยืนยันอีเมลและการรีเซ็ตรหัสผ่านอาจถูกใช้ รหัสยืนยัน ลิงก์รีเซ็ต เซสชัน และโทเค็นเป็นข้อมูลที่ต้องรักษาความปลอดภัย

## 4. ความรับผิดชอบต่อบัญชี

คุณมีหน้าที่ปกป้องบัญชีและวิธีการยืนยันตัวตนของคุณ ห้ามแบ่งปันข้อมูลเข้าสู่ระบบ ใช้บัญชีของผู้อื่น แอบอ้างเป็นผู้อื่น หรือหลีกเลี่ยงข้อจำกัดของระบบ หากสงสัยว่าบัญชีถูกเข้าถึงโดยไม่ได้รับอนุญาต ให้หยุดใช้เซสชันที่เกี่ยวข้องและใช้ช่องทางบัญชีหรือการสนับสนุนที่มี ระบบยืนยันตัวตน สิทธิฐานข้อมูล และการควบคุมฝั่งเซิร์ฟเวอร์เป็นส่วนแยกจากสิ่งที่แสดงในหน้าเว็บ

## 5. ข้อมูลที่เกี่ยวข้องกับบัญชี

ขึ้นอยู่กับฟีเจอร์ที่คุณใช้ บัญชีอาจเกี่ยวข้องกับข้อมูลยืนยันตัวตน ข้อมูลโปรไฟล์ ประวัติแบบประเมิน กิจกรรมในชุมชน รายงาน คำขอติดต่อ/สนับสนุน และข้อมูลอื่นที่จำเป็น ฐานทางกฎหมาย: ข้อมูลบัญชี — ความจำเป็นตามสัญญา; ข้อมูลสุขภาวะ/แบบประเมิน — ความยินยอมโดยชัดแจ้ง; เนื้อหาชุมชน — ความยินยอมสำหรับเนื้อหาที่ผู้ใช้ส่ง; รายงานและบันทึกการกลั่นกรอง — ผลประโยชน์โดยชอบด้วยกฎหมาย; ข้อมูลทางเทคนิค/ความปลอดภัย — ผลประโยชน์โดยชอบด้วยกฎหมาย ข้อมูลสุขภาวะและสุขภาพจิตถือเป็นข้อมูลส่วนบุคคลที่มีความละเอียดอ่อนในนโยบายนี้ และเมื่อจำเป็นต้องใช้ความยินยอมโดยชัดแจ้ง ต้องใช้ช่องยินยอมแยกที่ชัดเจนและไม่เลือกไว้ล่วงหน้า

## 6. ข้อมูลแบบประเมินและสุขภาวะ

คำตอบแบบประเมิน อายุ สัญชาติ ผลคัดกรอง ค่าที่เกี่ยวข้องกับความเสี่ยง สรุป คำแนะนำ และประวัติที่เกี่ยวข้องอาจเป็นข้อมูลสุขภาวะที่ละเอียดอ่อน สำหรับการส่งแบบประเมินใหม่ของผู้เข้าสู่ระบบ คำตอบจะถูกส่งไปยังฟังก์ชันวิเคราะห์ที่ต้องยืนยันตัวตนและอาจประมวลผลโดยผู้ให้บริการ AI ตามการตั้งค่า แต่ฐานข้อมูลจะบันทึกเฉพาะคะแนน/ระดับผลและข้อมูลทางเทคนิคที่จำเป็น รายละเอียดผลฉบับเต็มอาจถูกเก็บใน localStorage ของเบราว์เซอร์ (สูงสุด 20 รายการ) เพื่อแสดงผลบนอุปกรณ์นั้น ซึ่งผู้ที่เข้าถึงโปรไฟล์เบราว์เซอร์ที่เปิดค้างหรือใช้ร่วมกันอาจเห็นได้ หน้า History อ่านจากฐานข้อมูลเฉพาะข้อมูลคะแนน แบบประเมิน Guest คำนวณในเครื่อง ผลล่าสุดของผู้เยี่ยมชมและแบบประเมินที่ทำค้างไว้อาจเก็บใน sessionStorage ของแท็บนี้ คุณสามารถล้างผลประเมิน แบบประเมินที่ค้างไว้ อารมณ์ของผู้เยี่ยมชม เป้าหมาย และข้อมูลเชื่อมคะแนนที่ยังไม่ได้ใช้ในโปรไฟล์เบราว์เซอร์นี้ได้ในการตั้งค่า โดยข้อมูลในบัญชีและคะแนนที่แชร์แล้วจะยังคงอยู่ ยังไม่มีประวัติ Guest แบบถาวรและไม่มีการบันทึกผล Guest ใหม่ลง `guest_assessments` อาจมีข้อมูล Guest เดิมหรือข้อมูลที่ผู้ดูแลจัดการ แต่การอ่านผ่าน Data API จำกัดไว้เฉพาะข้อมูลคะแนนและ RLS จำกัดแถวให้ผู้ดูแล Guest ไม่ใช่การรับประกันว่าจะไม่สามารถเชื่อมโยงตัวตนได้ และข้อมูลแบบประเมินไม่ใช่เนื้อหาชุมชนสาธารณะ

## 7. การประมวลผลด้วย AI และการประมวลผลข้ามประเทศ

แบบประเมินหลักสามารถใช้การวิเคราะห์อัตโนมัติ โดย flow ที่บันทึกไว้สามารถลอง OpenAI ใช้ Google Gemini เป็นตัวสำรองเมื่อกำหนดค่าไว้ และใช้ logic สำรองภายในเครื่องเมื่อ AI ภายนอกใช้ไม่ได้ AI อาจสร้างสรุป คำแนะนำ หมวดหมู่ ค่าความเสี่ยง คำอธิบาย หรือแนวโน้ม AI เป็นเพียงส่วนช่วย ไม่ใช่ผู้มีอำนาจตัดสิน และอาจเข้าใจภาษา บริบท ความหมายทางวัฒนธรรม การประชด คำตอบไม่ครบ หรือสถานการณ์ที่ไม่ได้ให้ข้อมูลผิดพลาดได้ OpenAI, Google Gemini, Google sign-in, Supabase และ GitHub Pages อาจประมวลผลข้อมูลนอกประเทศไทย SafeSpace อาศัยมาตรการคุ้มครองตามสัญญามาตรฐานของผู้ให้บริการและไม่รับรองว่าการประมวลผลโดยบุคคลที่สามไม่มีความเสี่ยง

## 8. เครื่องมือดูแลตนเองและการเช็กอินอารมณ์

SafeSpace อาจมีแบบฝึกหายใจ การ grounding เครื่องมือปล่อยความกังวล การเช็กอินอารมณ์ และเสียงบรรยากาศ เครื่องมือเหล่านี้เป็นเครื่องมือด้านสุขภาวะทั่วไป เป็นทางเลือก และไม่ใช่การรักษาทางการแพทย์ การเช็กอินอารมณ์ไม่ใช่การวัดทางคลินิก ระบบติดตามต่อเนื่อง การทำนายสุขภาพจิตในอนาคต หรือการวินิจฉัย หากเครื่องมือทำให้ไม่สบายใจให้หยุดใช้และขอความช่วยเหลือจากโลกจริงที่เหมาะสมเมื่อจำเป็น

## 9. ชุมชน

ชุมชนเปิดให้ผู้ใช้อ่านและเมื่อได้รับอนุญาตสามารถแบ่งปันประสบการณ์และพูดคุยเรื่องสุขภาวะ ผู้เยี่ยมชมอ่านได้แต่ต้องเข้าสู่ระบบก่อนโพสต์หรือแสดงความคิดเห็น ปัจจุบันผู้ใช้ทั่วไปโพสต์สำเร็จที่ไม่ใช่ประกาศได้ไม่เกินสองโพสต์ในช่วงเวลา rolling 30 นาที และมีช่องทางประกาศสำหรับผู้ดูแล เนื้อหาชุมชนสร้างโดยผู้ใช้ ไม่ได้หมายความว่าถูกต้อง เป็นคำแนะนำจากผู้เชี่ยวชาญ เป็นส่วนตัว หรือได้รับการรับรอง ผู้ใช้ต้องไม่กลั่นแกล้ง คุกคาม เลือกปฏิบัติ แอบอ้าง เปิดเผยข้อมูลส่วนตัว สแปม ทำให้เข้าใจผิดโดยเจตนา หรือฝ่าฝืน Community Policy

ระบบจะแปลโพสต์ในชุมชนเมื่อผู้อ่านกดขอแปลเท่านั้น หากตัวแปลภาษาในเบราว์เซอร์พร้อม ระบบจะแปลบนอุปกรณ์ มิฉะนั้น SafeSpace จะส่งข้อความในโพสต์เป็นส่วน ๆ ไปยัง MyMemory ตามเงื่อนไขของ MyMemory ข้อความที่ส่งไปจะถูกเก็บไว้ในระยะยาว

## 10. ความเป็นส่วนตัว ความปลอดภัย และโครงสร้างทางเทคนิค

ให้ข้อมูลเท่าที่จำเป็นต่อฟีเจอร์ที่ใช้ ห้ามส่งรหัสผ่าน รหัสครั้งเดียว ข้อมูลการเงิน เลขประจำตัวรัฐ ที่อยู่แบบละเอียด ข้อมูลรับรองส่วนตัว หรือข้อมูลลับของผู้อื่น SafeSpace ใช้ Supabase Auth, Supabase Postgres, Supabase Row Level Security, Supabase Realtime, Supabase Edge Functions และ GitHub Pages รวมถึงการตรวจสอบฝั่งเซิร์ฟเวอร์/ฐานข้อมูล การจำกัดคำขอ ฟังก์ชัน AI ที่ยืนยันตัวตน และการควบคุมความปลอดภัยของเบราว์เซอร์ มาตรการเหล่านี้ช่วยลดความเสี่ยงแต่ไม่รับประกันความปลอดภัยสมบูรณ์ เอกสารความปลอดภัยปัจจุบันระบุว่า CSP ถูกใช้เป็น meta tag ไม่ใช่ HTTP response header SafeSpace บันทึกข้อจำกัดด้านความปลอดภัยไว้ภายในและทำงานเพื่อแก้ไข โดยไม่ควรถือว่าเวอร์ชันปัจจุบันไม่มีจุดอ่อนด้านความปลอดภัย

## 11. PDPA สิทธิ การเก็บรักษา การโอนข้อมูล ผู้เยาว์ และการติดต่อ

SafeSpace มุ่งประมวลผลข้อมูลตามวัตถุประสงค์ที่แจ้งและลดการเก็บข้อมูลที่ไม่จำเป็น คุณสามารถขอเข้าถึง ขอสำเนา/โอนย้าย แก้ไข ลบ คัดค้าน จำกัดการประมวลผล และถอนความยินยอมเมื่อฐานคือความยินยอม โดยอยู่ภายใต้กฎหมายและเงื่อนไขที่เกี่ยวข้อง ติดต่อ: safespacect@gmail.com ระยะเวลาเก็บรักษาที่ต้องยืนยัน: แบบประเมิน [จนกว่าผู้ใช้จะลบหรือบัญชีถูกลบ]; ติดต่อ/สนับสนุน [ยังไม่ได้ยืนยันระยะเวลาจัดเก็บ]; log เซิร์ฟเวอร์/ความปลอดภัย [ขึ้นอยู่กับแพ็กเกจและการตั้งค่าปัจจุบันของผู้ให้บริการ และยังไม่ได้ตรวจสอบยืนยัน]; โพสต์ชุมชน [จนกว่าผู้ใช้หรือผู้ดูแลจะลบ] ไม่ควรรับประกันการลบออกจาก backup, cache หรือ log ทุกระบบทันทีหากยังไม่ได้ตรวจสอบ Supabase Auth ถูกตั้งค่าให้บันทึก session ใน browser localStorage และไม่พบการเชื่อมต่อ analytics ในโค้ดแอปที่ตรวจสอบ SafeSpace ไม่ได้ตั้งใจสร้าง first-party cookies แต่อาจมีคุกกี้จาก Google sign-in หรือ hosting ที่ผู้ให้บริการควบคุม คุณมีสิทธิร้องเรียนต่อสำนักงานคณะกรรมการคุ้มครองข้อมูลส่วนบุคคล (PDPC) ที่ pdpc.or.th หากเชื่อว่าข้อมูลส่วนบุคคลของคุณถูกจัดการอย่างไม่เหมาะสม

## 12. เหตุฉุกเฉิน การเปลี่ยนแปลงนโยบาย และข้อเตือนสุดท้าย

ประเทศไทย: 1669 — เหตุฉุกเฉินทางการแพทย์; 1323 — สายด่วนสุขภาพจิต กรมสุขภาพจิต; 1300 — สายด่วนช่วยเหลือสังคม พม. โดยเฉพาะเด็กและเยาวชน SafeSpace ไม่สามารถติดตามคุณแบบเรียลไทม์ ส่งเจ้าหน้าที่ฉุกเฉิน รับประกันว่าจะมีคนเห็นข้อความทันที หรือรับประกันว่า AI จะตรวจพบสถานการณ์เร่งด่วนได้ Version 1.2 — ตุลาคม 2569 SafeSpace อาจปรับปรุงนโยบายเมื่อฟีเจอร์ การประมวลผลข้อมูล ความปลอดภัย หรือกฎเปลี่ยนแปลงอย่างมีนัยสำคัญ ก่อนสร้างบัญชีหรือเข้าสู่ระบบต้องมีโอกาสอ่านนโยบาย ห้ามเลือกช่องยินยอมไว้ล่วงหน้า และควรแสดงการยอมรับและปฏิเสธอย่างชัดเจนและเทียบเคียงกันได้

## 13. ขั้นตอนสมัคร: นโยบาย วันเกิด และการแบ่งปันคะแนน

ระหว่างสร้างบัญชี ผู้ใช้เลือกเข้าสู่ระบบด้วย Google หรือสมัครด้วยอีเมลก่อน จากนั้นอ่าน SafeSpace Policy ในหน้าต่างป๊อปอัป และต้องยอมรับนโยบายพร้อมให้ความยินยอมต่อข้อมูลสุขภาวะตามช่องที่กำหนดก่อนดำเนินการต่อ แบบฟอร์มสมัครให้เลือกวัน เดือน และปีเกิดแยกกัน ระบบจัดเก็บวันเกิดแบบเต็มไว้ในตารางส่วนตัวที่อ่านได้เฉพาะเจ้าของบัญชี ผู้ดูแลและแดชบอร์ดผู้ใช้ไม่สามารถดูวันเกิดแบบเต็มได้ และระบบคำนวณอายุเพื่อใช้กับฟีเจอร์บัญชี ผู้สมัครต้องมีอายุอย่างน้อย 13 ปี นอกจากนี้ต้องเลือกอย่างชัดเจนว่าจะตอบ ใช่ หรือ ไม่ สำหรับการแบ่งปันคะแนนความเสี่ยงจากแบบประเมินให้ผู้ดูแล SafeSpace โดยค่าเริ่มต้นจะไม่แบ่งปัน เว้นแต่ผู้ใช้เลือก ใช่ การแบ่งปันครอบคลุมเฉพาะคะแนนและระดับความเสี่ยง ไม่รวมคำตอบแบบประเมินหรือข้อความที่เขียน และสามารถเปลี่ยนได้ภายหลังในหน้า Sharing Preferences ระบบเก็บตัวเลือกไว้ชั่วคราวในเซสชันเบราว์เซอร์ระหว่างยืนยันตัวตน และบันทึกลงการตั้งค่าของผู้ใช้เมื่อมีเซสชันที่เข้าสู่ระบบแล้วเท่านั้น หากบันทึกไม่สำเร็จ การตั้งค่าอาจยังไม่ถูกนำไปใช้ ผู้ใช้ควรตรวจสอบหน้า Sharing Preferences แทนการสันนิษฐานว่าบันทึกสำเร็จ ผู้ใช้สามารถปฏิเสธนโยบายหรือความยินยอมที่จำเป็นและยุติการสมัครได้

## 14. การเช็กอินอารมณ์และการจัดเก็บในบัญชี

ฟีเจอร์ Mood Check-in ให้เลือกอารมณ์และปัจจัยที่อาจเกี่ยวข้องโดยเลือกปัจจัยหรือไม่ก็ได้ สำหรับผู้ที่เข้าสู่ระบบ ระบบบันทึกอารมณ์และปัจจัยรายวันในตาราง mood_checkins ของ Supabase ที่เชื่อมโยงกับบัญชี และโหลดรายการล่าสุดเพื่อแสดงประวัติ สำหรับผู้เยี่ยมชม ระบบใช้ localStorage ในเบราว์เซอร์แทน ข้อมูลในเบราว์เซอร์อาจมองเห็นได้โดยผู้ที่เข้าถึงอุปกรณ์หรือโปรไฟล์เบราว์เซอร์เดียวกัน ข้อมูลอารมณ์เป็นข้อมูลสุขภาวะ ไม่ใช่การวัดทางคลินิก การติดตามต่อเนื่อง หรือการวินิจฉัย โค้ดปัจจุบันโหลดข้อมูลเช็กอินย้อนหลังได้สูงสุด 365 วันเพื่อแสดงผล แต่ยังไม่ได้ยืนยันระยะเวลาจัดเก็บระยะยาวและการลบจาก backup อย่างอิสระ จึงไม่รับประกันว่าจะลบออกจาก backup หรือ log ทุกระบบได้ทันที

## 15. การเข้าถึงของผู้ดูแลและการควบคุมการแบ่งปัน

ผู้ดูแลมีฟังก์ชันจัดการแอป ซึ่งอาจรวมถึงการจัดการบัญชี การกลั่นกรองชุมชน รายงาน คำขอติดต่อ และการจัดการแหล่งข้อมูล การเข้าถึงคะแนนแบบประเมินแยกจากการกลั่นกรองทั่วไป โดยคะแนนและระดับความเสี่ยงของผู้ใช้ที่เข้าสู่ระบบจะส่งให้ผู้ดูแลผ่านกระบวนการแบ่งปันที่จำกัดสิทธิ และการเลือก ใช่ ของผู้ใช้มีจุดประสงค์เพื่ออนุญาตการแบ่งปันนี้ คำตอบแบบประเมินและข้อความที่เขียนไม่รวมอยู่ในการตั้งค่าหรือมุมมองคะแนนที่แบ่งปันของผู้ดูแล สิทธิฐานข้อมูลและการตรวจสอบฝั่งเซิร์ฟเวอร์มีไว้เพื่อจำกัดการเข้าถึง แต่ไม่ทำให้บริการปราศจากความเสี่ยง อย่าสันนิษฐานว่าผู้ดูแลมองเห็นข้อมูลทั้งหมด หรือการตั้งค่าที่แสดงรับประกันว่าข้อมูลทุกสำเนาในอดีตหรือ cache ถูกลบแล้ว หากมีคำถามหรือคำขอ โปรดตรวจสอบ Sharing Preferences หรือติดต่อช่องทางความเป็นส่วนตัว
