'use strict';
const EDITION=document.documentElement.dataset.edition;
const storagePrefix=EDITION==='B'?'edition_b_':'';
const STUDENT_PREFIX=storagePrefix+'teacher_matching_fresh_student_';
const KEY=storagePrefix+'teacher_matching_fresh_v1',SKEY=storagePrefix+'teacher_matching_fresh_session',LKEY=storagePrefix+'teacher_matching_fresh_lang';
const $=id=>document.getElementById(id);
const deep=x=>JSON.parse(JSON.stringify(x));
const clean=s=>String(s??'').replace(/[\u0000-\u001f]/g,' ').trim();
const norm=s=>String(s??'').normalize('NFKC').toLowerCase().replace(/[\s　·・\-－()（）]/g,'');
const lines=s=>String(s??'').split(/[\n,、，]+/).map(clean).filter(Boolean).slice(0,20);
const uid=()=>Math.random().toString(36).slice(2,10)+Date.now().toString(36);
const PURPOSES=[['university','大学受験・進学','University admissions / study'],['hsjob','高校卒業後の就職','Employment after high school'],['gradjob','大学卒業後の就職','Employment after university']];
const STUDY_TYPES=[['primary','卒業時の主専攻','Primary major at graduation'],['former','途中で変更した以前の専攻','Former major (changed)'],['double','第二専攻・二重専攻','Second major / double major'],['minor','副専攻','Minor'],['coursework','履修・学習経験','Coursework / study experience']];
const SUPPORT_KINDS=[['admissions','入試・出願相談','Admissions / applications'],['study','学部・授業・大学生活','Academics / campus life'],['career','卒業後の進路','Careers after graduation'],['general','その他の進路相談','General guidance']];
const SOURCE_TYPES=[['guidance','進路指導・合格者支援の経験','Guidance / successful applicant support'],['personal','自身の在学・受験経験','Personal attendance / application'],['academic','専門分野の知識','Academic subject expertise'],['research','情報収集・調査した内容','Research / verified information'],
 ['attendance','自身が在学・卒業した経験','Personal enrollment / graduation'],
 ['application','自身が大学を受験した経験','Personal university application'],
 ['successfulGuidance','合格者を指導した経験','Guidance of successful applicants'],
 ['careerGuidance','進路指導の経験','Career guidance experience'],
 ['universityKnowledge','大学・学部・学科に関する知識','Knowledge of the university or program']];
const CATEGORIES=[
['literature','文学・言語','Literature & Languages'],['history','歴史・文化','History & Culture'],['philosophy','哲学・思想','Philosophy & Ethics'],['psychology','心理学','Psychology'],['sociology','社会学','Sociology'],['education','教育・保育','Education & Childcare'],['law','法律・政治','Law & Politics'],['economics','経済学','Economics'],['business','経営・商学','Business & Commerce'],['international','国際・観光','International & Tourism'],['arts','芸術・表現','Arts & Performance'],['design','デザイン学','Design'],['architecture','建築・住環境','Architecture & Living Environments'],['it','情報学','Information Technology'],['science','数学・自然科学','Mathematics & Natural Sciences'],['engineering','工学','Engineering'],['health','医療・保健','Medicine & Healthcare'],['life','生命・農学・食','Life Science, Agriculture & Food'],['environment','環境・地球科学','Environment & Earth Science'],['sports','スポーツ科学','Sports Science'] ];
// Each subject can belong to multiple groups; the underlying subject ID remains unique.
const RAW_TOPICS=[
['Japanese literature','日本文学','literature'],['English literature','英米文学','literature'],['World literature','世界文学','literature'],['Creative writing','文芸創作','literature,arts'],['Linguistics','言語学','literature'],['Japanese language education','日本語教育','literature,education'],['English language teaching','英語教育','literature,education'],['Translation','翻訳','literature,international'],['Interpretation','通訳','literature,international'],['Intercultural communication','異文化コミュニケーション','literature,international'],
['Japanese history','日本史','history'],['World history','世界史','history'],['Archaeology','考古学','history'],['Cultural anthropology','文化人類学','history,sociology'],['Folklore studies','民俗学','history'],['Cultural studies','文化研究','history,sociology'],['Art history','美術史','history,arts'],
['Philosophy','哲学','philosophy'],['Ethics','倫理学','philosophy'],['Religious studies','宗教学','philosophy'],['Aesthetics','美学','philosophy,arts'],['Logic','論理学','philosophy,science'],
['Clinical psychology','臨床心理学','psychology,health'],['Social psychology','社会心理学','psychology,sociology'],['Cognitive psychology','認知心理学','psychology'],['Developmental psychology','発達心理学','psychology,education'],['Educational psychology','教育心理学','psychology,education'],['Sports psychology','スポーツ心理学','psychology,sports'],['Counseling psychology','カウンセリング心理学','psychology,health,education'],
['Sociology','社会学','sociology'],['Media studies','メディア研究','sociology'],['Social research','社会調査','sociology'],['Gender studies','ジェンダー研究','sociology'],['Community development','地域づくり','sociology'],['Public relations','広報','sociology,business'],['Journalism','ジャーナリズム','sociology,literature'],
['Teacher education','教員養成','education'],['Special needs education','特別支援教育','education'],['Early childhood education','幼児教育','education'],['Childcare','保育','education'],['Career guidance','進路指導','education'],['Education technology','ICT教育','education,it'],['Pedagogy','教育方法論','education'],['Performing arts education','演劇教育','arts,education'],
['Civil law','民法','law'],['Criminal law','刑法','law'],['Constitutional law','憲法','law'],['International law','国際法','law,international'],['Political science','政治学','law'],['Public administration','行政学','law'],['Public policy','公共政策','law,economics'],['Civil service exam','公務員試験','law'],
['Microeconomics','ミクロ経済学','economics'],['Macroeconomics','マクロ経済学','economics'],['Econometrics','計量経済学','economics,science'],['Behavioral economics','行動経済学','economics,psychology'],['International economics','国際経済学','economics,international'],['Labor economics','労働経済学','economics'],['Finance','金融論','economics,business'],['Statistics','統計学','economics,science,it'],
['Entrepreneurship','起業','business'],['Management strategy','経営戦略','business'],['Marketing','マーケティング','business'],['Accounting','会計学','business'],['Business planning','事業開発','business'],['Human resource management','人的資源管理','business'],['Product management','商品企画','business,design'],['Brand management','ブランド戦略','business,design'],['Project management','プロジェクトマネジメント','business,it'],
['International relations','国際関係','international,law'],['International cooperation','国際協力','international'],['Study abroad','海外留学','international,education'],['Tourism','観光学','international'],['Hotel management','ホテル経営','international,business'],['Aviation service','航空サービス','international'],['Multicultural society','多文化共生','international,sociology'],
['Acting','演技','arts'],['Voice acting','声優・ナレーション','arts'],['Theatre direction','舞台演出','arts'],['Theatre production','舞台制作','arts,business'],['Screenwriting','脚本','arts,literature'],['Film production','映像制作','arts,design'],['Film editing','映像編集','arts,it'],['Music theory','音楽理論','arts'],['Composition','作曲','arts'],['Drums','ドラム','arts'],['Dance','ダンス','arts,sports'],['Stage lighting','舞台照明','arts,engineering'],['Stage sound','舞台音響','arts,engineering'],['Photography','写真','arts,design'],['Animation','アニメーション制作','arts,design'],
['Interior design','インテリアデザイン','design,architecture,arts'],['Spatial design','空間デザイン','design,architecture'],['Furniture design','家具デザイン','design,architecture'],['Graphic design','グラフィックデザイン','design,arts'],['Product design','プロダクトデザイン','design,engineering'],['UX design','UXデザイン','design,it'],['Fashion design','ファッションデザイン','design,arts'],['Color theory','色彩計画','design,arts'],['Service design','サービスデザイン','design,business'],['Game design','ゲームデザイン','design,it,arts'],
['Architectural design','建築設計','architecture,engineering'],['Housing studies','住居学','architecture'],['Urban planning','都市計画','architecture,engineering'],['Landscape architecture','ランドスケープ','architecture,design'],['Universal design','ユニバーサルデザイン','architecture,design,health'],['Building environment','建築環境','architecture,engineering'],['Architectural history','建築史','architecture,history'],
['Programming','プログラミング','it'],['Web application development','Webアプリ開発','it'],['Artificial intelligence','人工知能','it'],['Machine learning','機械学習','it,science'],['Data science','データサイエンス','it,science'],['Cybersecurity','情報セキュリティ','it'],['Computer networks','ネットワーク','it'],['Information design','情報デザイン','it,design'],
['Mathematics','数学','science'],['Applied mathematics','応用数学','science,engineering'],['Physics','物理学','science'],['Chemistry','化学','science'],['Biology','生物学','science,life'],['Astronomy','天文学','science'],['Geology','地質学','science,environment'],['Meteorology','気象学','science,environment'],
['Mechanical engineering','機械工学','engineering'],['Electrical engineering','電気電子工学','engineering'],['Robotics','ロボット工学','engineering,it'],['Aerospace engineering','航空宇宙工学','engineering'],['Civil engineering','土木工学','engineering'],['Materials engineering','材料工学','engineering'],['Sound engineering','音響工学','engineering,arts'],
['Medicine','医学','health'],['Nursing','看護学','health'],['Pharmacy','薬学','health'],['Physical therapy','理学療法','health,sports'],['Occupational therapy','作業療法','health'],['Public health','公衆衛生学','health'],['Nutrition','栄養学','health,life'],['Social welfare','社会福祉学','health,sociology'],['Psychiatry','精神医学','health,psychology'],
['Agricultural science','農学','life'],['Food science','食品科学','life'],['Fisheries','水産学','life'],['Animal science','畜産学','life'],['Horticulture','園芸学','life'],['Food development','食品開発','life,business'],['Food education','食育','life,education'],
['Environmental science','環境科学','environment'],['Ecology','生態学','environment,life'],['Environmental conservation','環境保全','environment'],['Disaster prevention','防災','environment,engineering'],['Renewable energy','再生可能エネルギー','environment,engineering'],['Climate science','気候科学','environment'],
['Sports coaching','スポーツ指導','sports,education'],['Exercise physiology','運動生理学','sports,health'],['Sports management','スポーツマネジメント','sports,business'],['Sports medicine','スポーツ医学','sports,health'],['Sports rehabilitation','スポーツリハビリテーション','sports,health'] ];
const RAW_CAREERS=[
['公務員・公共','Public service','国家公務員（行政職）','National government officer'],['公務員・公共','Public service','地方公務員（行政職）','Local government officer'],['公務員・公共','Public service','警察官','Police officer'],['公務員・公共','Public service','消防士','Firefighter'],['公務員・公共','Public service','外交官','Diplomat'],
['教育・保育','Education','学校教員','School teacher'],['教育・保育','Education','特別支援学校教員','Special education teacher'],['教育・保育','Education','保育士','Childcare professional'],['教育・保育','Education','大学教員','University professor'],
['芸術・エンタメ','Arts & Entertainment','声優','Voice actor'],['芸術・エンタメ','Arts & Entertainment','俳優','Actor'],['芸術・エンタメ','Arts & Entertainment','舞台演出家','Theatre director'],['芸術・エンタメ','Arts & Entertainment','ミュージシャン','Musician'],['芸術・エンタメ','Arts & Entertainment','映像制作','Film producer'],['芸術・エンタメ','Arts & Entertainment','アニメーター','Animator'],['芸術・エンタメ','Arts & Entertainment','ダンサー','Dancer'],
['デザイン・建築','Design & Architecture','インテリアデザイナー','Interior designer'],['デザイン・建築','Design & Architecture','建築士','Architect'],['デザイン・建築','Design & Architecture','グラフィックデザイナー','Graphic designer'],['デザイン・建築','Design & Architecture','UXデザイナー','UX designer'],['デザイン・建築','Design & Architecture','家具デザイナー','Furniture designer'],['デザイン・建築','Design & Architecture','都市計画家','Urban planner'],
['ビジネス・金融','Business & Finance','経営者','Entrepreneur'],['ビジネス・金融','Business & Finance','マーケター','Marketer'],['ビジネス・金融','Business & Finance','公認会計士','Certified public accountant'],['ビジネス・金融','Business & Finance','金融アナリスト','Financial analyst'],['ビジネス・金融','Business & Finance','営業職','Sales professional'],
['IT・理工','IT & Engineering','プログラマー','Software engineer'],['IT・理工','IT & Engineering','データサイエンティスト','Data scientist'],['IT・理工','IT & Engineering','情報セキュリティ技術者','Cybersecurity professional'],['IT・理工','IT & Engineering','ロボット技術者','Robotics engineer'],
['医療・福祉','Healthcare','医師','Physician'],['医療・福祉','Healthcare','看護師','Nurse'],['医療・福祉','Healthcare','薬剤師','Pharmacist'],['医療・福祉','Healthcare','理学療法士','Physical therapist'],['医療・福祉','Healthcare','社会福祉士','Social worker'],['医療・福祉','Healthcare','心理カウンセラー','Counselor'],
['文学・文化','Writing & Culture','編集者','Editor'],['文学・文化','Writing & Culture','翻訳者','Translator'],['文学・文化','Writing & Culture','通訳者','Interpreter'],['文学・文化','Writing & Culture','学芸員','Museum curator'],
['観光・サービス','Tourism & Services','ホテルスタッフ','Hotel staff'],['観光・サービス','Tourism & Services','旅行プランナー','Travel planner'],['観光・サービス','Tourism & Services','客室乗務員','Flight attendant'],
['自然・環境','Science & Environment','研究者','Research scientist'],['自然・環境','Science & Environment','農業従事者','Agricultural professional'],['自然・環境','Science & Environment','環境コンサルタント','Environmental consultant'],
['スポーツ','Sports','スポーツ指導者','Sports coach'],['スポーツ','Sports','スポーツトレーナー','Athletic trainer'] ];
const QUALIFICATIONS=[['英語検定','English proficiency certification'],['TOEIC','TOEIC'],['簿記','Bookkeeping certification'],['基本情報技術者試験','Fundamental Information Technology Engineer'],['ITパスポート','IT Passport'],['色彩検定','Color certification'],['インテリアコーディネーター','Interior coordinator qualification'],['建築士','Architect license'],['保育士資格','Childcare qualification'],['看護師免許','Nursing license'],['教員免許','Teaching license'],['統計検定','Statistics certification']];
const DEMO_STUDENT_GROUPS=[
 {id:'class1a',ja:'高校1年A組（架空）',en:'Grade 10, Class A (fictional)',count:5},
 {id:'class1b',ja:'高校1年B組（架空）',en:'Grade 10, Class B (fictional)',count:8}
];
const DICT={
adminTeacherRoster:['先生一覧','Teacher list'],
adminStudentRoster:['生徒一覧','Student list'],
adminRosterBack:['管理者画面に戻る','Back to admin'],
adminRosterName:['名前','Name'],
adminRosterLocal:['このブラウザーのこの版に保存されたアカウントが表示されます。','Shows accounts saved in this browser for this edition.'],
adminRosterCount:['登録人数：{count}人','Registered accounts: {count}'],
adminRosterUnnamed:['未登録','Not registered'],
adminRosterNameError:['名前を読み込めません','Unable to read name'],
adminRosterError:['一覧を読み込めませんでした。','Unable to load the list.'],
adminRosterEmpty:['登録済みのアカウントはありません。','No accounts registered.'],

editEntry:['編集','Edit'],
saveEntryEdit:['変更を保存','Save changes'],
cancelEntryEdit:['編集を取り消す','Cancel editing'],
copyGroupIds:['生徒IDをまとめてコピー','Copy all student IDs'],

relatedTitle:['こちらの先生もおすすめです','Other teachers to consider'],
relatedIntro:['登録された別の分野や経験から、進路を考える視点を広げられる先生です。','These teachers’ listed areas and experiences may offer another perspective on your plans.'],
relatedEmpty:['関連性の根拠を確認できる先生は見つかりませんでした。','No other teachers with a confirmed connection were found.'],
relatedBadge:['関連分野・経験から紹介','Related area or experience'],
relatedQuery:['関連する希望条件','Related to your search'],
relatedEvidence:['先生が登録した相談分野・経験','Listed area or experience'],
relatedWhy:['紹介する理由','Why this teacher is suggested'],
interviewTitle:['面接練習をしたい方へ','If you want to practice interviewing'],
interviewAdvice:['学校の案内に沿いながら、複数の先生から異なる視点のアドバイスを受けることもおすすめです。','Follow your school’s guidance and consider asking several teachers for different perspectives.'],

groupAccessTitle:['生徒の一括利用許可（デモ）','Grant student access to a class (demo)'],
groupAccessIntro:['架空のクラスを選ぶと、生徒全員分のデモIDをまとめて作成できます。','Select a fictional class to issue demo IDs for its students in one step.'],
groupAccessClass:['対象クラス','Class'],
groupAccessGrant:['このクラスを一括で許可','Grant access to this class'],
groupAccessPending:['対象は{count}人です。許可すると、各生徒のデモIDが発行されます。','This class has {count} students. Granting access will issue a demo ID for each student.'],
groupAccessGranted:['{count}人分の利用を許可済みです。','Access has been granted to {count} students.'],
groupAccessIds:['発行済みの生徒ID','Issued student IDs'],

universityIntent:['進学相談で重視する内容','Priority for university guidance'],
admissionsIntent:['入試・出願','Admissions and applications'],
campusIntent:['授業・大学生活','Academics and campus life'],
experienceDetails:['選択した分野・職業の経験を登録（任意）','Register experience in selected fields and careers (optional)'],
experienceHelp:['実務経験がある分野・職業だけにチェックを付け、プロフィールを保存してください。','Check the fields and careers in which you have practical experience, then save your profile.'],
topicPractice:['専門分野の実務経験','Practical experience in the field'],
careerPractice:['職業の実務経験','Work experience in the career'],
universityWideInput:['この大学全般の相談に対応できる','Available for general advice about this university'],
universityWideReason:['大学全般の相談に対応可能と登録されています。','General advice about this university is listed.'],
universityWideValidation:['大学全般を登録する場合は、大学名を入力し、学部・学科を空欄にしてください。','For university-wide advice, enter the university and leave faculty and department blank.'],
placeExact:['完全一致','Exact match'],
placePartial:['部分一致（名称は要確認）','Partial match (verify the name)'],
placeUnregistered:['相談対応情報は未登録','No guidance information registered'],
placeOutOfScope:['上位の条件が不一致のため照合対象外','Different parent scope'],
placeDifferent:['登録情報と不一致','Differs from the registered information'],
placeUnspecified:['条件指定なし','No search criterion'],
placeConflictContext:['大学・学部が異なる場合、配下の名称は同じ名称でも一致点に含めません。','A different university or faculty blocks points for a lower-level name.'],
recommendationScope:['相談できる内容（登録情報）','Listed consultation topics'],
recommendationMatch:['希望条件との一致','Matches your preferences'],
recommendationEvidence:['登録されている知識・経験','Listed knowledge and experience'],
recommendationGaps:['照合した登録で未登録の項目','Fields missing from the matched entry'],
recommendationCheck:['相談前に確認したいこと','Check before contacting'],
recommendationDetails:['詳しい推薦理由','Detailed recommendation reasons'],
recommendationProfile:['その他の教員登録情報','Other teacher profile information'],
recommendationUnknownScope:['希望条件に対応する具体的な相談内容は、照合した登録から確認できません。','The matched entries do not establish a specific consultation topic.'],
recommendationUnknownEvidence:['一致した条件に関する知識・経験の詳細は、照合した登録から確認できません。','The matched entries do not establish further details about knowledge or experience.'],
recommendationGapNote:['未登録の項目は、経験や対応の有無が分からない状態です。','Unlisted fields leave experience or availability unknown.'],
recommendationPartial:['名称が部分一致しています。対象の大学・学部・学科は先生に確認してください。','Some names match partially. Confirm the institution or program with the teacher.'],
recommendationDifferent:['対象の大学・学部・学科に異なる登録があります。詳しい推薦理由で確認できます。','A registered institution or program differs. See the detailed reasons.'],
recommendationMissingSource:['大学の相談対応を支える知識・経験の根拠','Basis for university guidance'],
recommendationShow:['表示','Show'],
recommendationClose:['閉じる','Close'],
recommendationScopeTopic:['専門分野','Subject'],
recommendationScopeCareer:['職業','Career'],
recommendationScopeQualification:['資格・検定の相談','Qualification guidance'],
supportKindReason:['登録された相談内容','Listed guidance area'],
supportEvidence:['一致した相談範囲で登録されている経験・知識','Experience or knowledge registered for the matched scope'],
qualificationReason:['資格・検定の相談対応知識','Listed knowledge of the qualification'],
careerKnowledgeReason:['職業に関する相談対応知識','Listed knowledge of the career'],
brand:['教員マッチングアプリ','Teacher Matching App'],brandSub:['目的に合う学校の先生を探す','Find a school teacher for your goals'],demoNotice:['これは架空データを使った操作確認用の試作です。IDは本人認証ではなく、入力内容はこのブラウザー内だけに保存されます。実在する生徒・先生の個人情報を入力しないでください。','Prototype using fictional data only. IDs do not authenticate users. Data is stored only in this browser. Do not enter real students’ or teachers’ personal information.'],logout:['ログアウト','Log out'],loginTitle:['デモIDでログイン','Sign in with a demo ID'],loginIntro:['生徒・先生・管理者の画面を試せます。実在の個人情報は入力しないでください。','Try student, teacher, and admin views. Do not enter real personal information.'],loginId:['ログインID','Login ID'],loginAction:['ログイン','Sign in'],tryId:['試すIDを選択してください：','Choose a demo ID:'],sampleStudent:['生徒 S1001','Student S1001'],sampleTeacher:['先生 T1001','Teacher T1001'],sampleAdmin:['管理者 A1001','Admin A1001'],aboutTitle:['この試作でできること','What this prototype does'],studentTitle:['相談する先生を探す','Find a teacher to consult'],studentIntro:['保存済みの入力内容を確認しながら、毎回最初のページから進めます。','Review your saved details in order, starting from page one every time.'],identityTitle:['基本情報の確認','Check your basic information'],identityInfo:['登録済みの内容があれば表示します。変更がなければそのまま「進む」を選んでください。','Saved details will be prefilled. If everything is correct, select Next.'],newYear:['新年度になったため、学年・クラスを確認し直してください。','A new academic year has started. Please confirm your grade and class.'],name:['氏名（デモ用）','Name (demo only)'],grade:['学年','Grade'],class:['クラス','Class'],namePlaceholder:['例：テスト 太郎（架空）','e.g. Demo Student'],classPlaceholder:['例：A組','e.g. Class A'],purposeTitle:['先生に相談したい目的','What would you like help with?'],purposeInfo:['前回の選択も保持されます。毎回確認したうえで進んでください。','Your previous selection is saved. Review it before proceeding.'],universityTitle:['大学・学部・学科','University, faculty, and department'],universityInfo:['決まっている項目だけ入力してください。大学名、学部、学科のうち一つだけでも先生を検索できます。','Enter only what you know. You can search using only a university, a faculty, or a department.'],uniName:['大学名','University'],faculty:['学部・学群','Faculty / school'],department:['学科・専攻','Department / program'],undecided:['未定','Undecided'],interestsTitle:['興味分野・目指す職業','Interests and future careers'],interestInfo:['大学情報だけで検索することも、専門分野・職業と組み合わせることもできます。検索条件を1つ以上指定してください。','Search by university information alone, or combine it with subjects and careers. These fields are optional.'],topicSelectTitle:['興味・専門分野','Subjects and areas of interest'],topicSearch:['専門分野を検索','Search subjects'],topicSearchPlaceholder:['例：演技、看護、インテリア','e.g. acting, nursing, interior design'],topicCategory:['分野ジャンル（任意）','Subject category (optional)'],multiHint:['複数分野を選択できます。異なる分類も組み合わせられます。','Select multiple fields across different categories.'],freeTopics:['一覧にない専門分野（任意・改行区切り）','Other subjects (optional; one per line)'],freeTopicsPlaceholder:['例：舞台衣装制作','e.g. Costume design'],careerTitle:['目指している職業','Future careers'],careerSearch:['職業を検索','Search careers'],careerSearchPlaceholder:['例：声優、デザイナー','e.g. voice actor, designer'],careerGenre:['職業ジャンル（任意）','Career category (optional)'],freeCareers:['一覧にない職業（任意・改行区切り）','Other careers (optional; one per line)'],freeCareersPlaceholder:['例：美術展示プランナー','e.g. Exhibition planner'],resultsTitle:['先生の検索結果','Teacher search results'],editSearch:['条件を修正する','Edit search'],resultsIntro:['登録された相談内容と、希望条件に一致した点を表示します。詳しい推薦理由は各カードで開けます。','Review each teacher’s listed consultation topics and matched preferences. Open a card’s details for the full reasons.'],teamsTitle:['Teamsで送る申込文','Message for Microsoft Teams'],teamsInfo:['このアプリから申込・送信・先生への通知は行われません。文章をコピーして、学校指定のTeamsから先生に送信してください。','This app does not book, send, or notify teachers. Copy the message and send it to your teacher through your school’s Microsoft Teams.'],copy:['文章をコピー','Copy message'],teacherTitle:['先生の登録情報','Teacher profile'],teacherIntro:['対応できる分野と学習歴を区別して登録できます。別の大分類の専門分野も複数選択できます。','Add your consultation areas separately from your academic history. You can select fields across multiple categories.'],teacherNoInbox:['相談申込はこのアプリでは受信・保存しません。生徒はTeamsで直接連絡します。','This app does not receive or store consultation requests. Students contact teachers directly via Teams.'],teacherProfile:['基本情報・対応範囲','Profile and consultation scope'],displayName:['表示名','Display name'],displayNameEn:['英語の表示名（任意）','English display name (optional)'],purposes:['対応できる相談目的（複数選択）','Types of consultation you can provide'],teacherAbout:['紹介文（生徒に表示）','Introduction (shown to students)'],teacherPublic:['公開できる経験や資格（任意）','Experience / qualifications to share (optional)'],teacherTopics:['相談対応できる専門分野・職業','Subjects and careers you can advise on'],teacherTopicsInfo:['複数の大分類を横断して選択できます。選択内容は保存されます。','Select from as many different categories as needed. Selections are saved.'],teacherTopicHint:['チェックを付けた分野は、異なるジャンルへ移動しても保持されます。','Selected subjects stay selected when you change categories.'],saveProfile:['この内容を保存する','Save profile'],schoolHistoryTitle:['大学で学んだ専攻・学習歴','Academic majors and study history'],schoolHistoryHelp:['以前の専攻、卒業時の専攻、二重専攻、副専攻、履修経験を分けて記録できます。学んだ経験だけで相談対応を保証するものではありません。','Record former majors, primary majors, double majors, minors, or coursework separately. Studying a subject does not automatically mean you can advise students about it.'],addHistory:['学習歴を追加','Add academic history'],majorField:['学んだ分野・専攻','Field / major studied'],studyType:['学習歴の種類','Type of academic history'],historyNote:['補足（任意）','Notes (optional)'],addButton:['追加する','Add'],uniSupportTitle:['相談に対応できる大学・学部・学科','Universities / faculties you can advise on'],uniSupportInfo:['単なる卒業・在学経験とは区別して、現在相談できる大学情報を登録してください。大学・学部・学科のうち、対応できる範囲だけ入力できます。','Register university-specific information you can currently advise on, separately from your own attendance history. Leave unknown or unsupported fields blank.'],supportKind:['相談できる内容','Consultation type'],experienceSource:['知識の根拠','Basis of knowledge'],checkedYear:['確認した年（任意）','Year information was checked (optional)'],catalogAddTitle:['専門分野・資格・分類の追加','Add subjects, qualifications, or categories'],catalogAddHelp:['不足している項目を追加できます。同じブラウザー内の生徒・先生の選択肢にも反映されます。実運用には共有データベースが必要です。','Add missing categories and subjects. They appear for all demo accounts in this browser. A shared database is required for real deployment.'],addKind:['追加する項目','Item type'],category:['大分類','Category'],subcategory:['中分類','Subcategory'],nameJa:['日本語の項目名','Japanese name'],nameEn:['英語の項目名（任意）','English name (optional)'],otherCategoryHelp:['追加した専門分野は、必要に応じて管理者が複数分類に紐づけられます。','Additional category associations can be added in later versions.'],catalogAddBtn:['項目を追加する','Add item'],ownAdditions:['自分が追加した項目','Items you added'],deleteApproval:['削除は管理者に申請し、承認されると実行されます。','Removal requires an administrator to approve your request.'],scheduleManageTitle:['相談可能な予定表（B版のみ）','Weekly availability (Edition B only)'],scheduleManageInfo:['○＝相談可能、△＝要確認、×＝不可。各マスを押すと状態が切り替わります。端末内デモのため他端末とは同期しません。','○ = available, △ = needs confirmation, × = unavailable. Click a cell to change it. This local demo does not sync between devices.'],adminTitle:['管理画面（デモ）','Admin area (demo)'],adminDesc:['分類・先生IDの管理と、先生からの項目削除申請を確認します。','Manage test accounts and review teacher requests to remove catalog items.'],pendingDelete:['削除の承認待ち','Pending removal requests'],accountsTitle:['テスト用アカウントを追加','Create test accounts'],createTeacher:['先生IDを作成','Create teacher ID'],createStudent:['生徒IDを作成','Create student ID'],adminInfoTitle:['登録データの概要','Data overview'],adminWarning:['この画面のIDはアクセス制御ではありません。学校での公開に使用しないでください。','Demo IDs are not access control. Do not use this prototype in a real school deployment.'],back:['← 戻る','← Back'],home:['⌂ ホーム','⌂ Home'],next:['進む →','Next →'],searchTeachers:['先生を探す →','Find teachers →'],none:['なし','None'],all:['すべて','All'],allCats:['すべての分類','All categories'],allCareers:['すべての職業ジャンル','All career categories'],noHits:['一致する候補がありません','No matches'],selectAtLeast:['選択してください。','Please select an option.'],requiredIdentity:['氏名・学年・クラスを入力してください。','Please enter a name, grade, and class.'],saved:['保存しました。','Saved.'],saveFailed:['保存できませんでした。ブラウザーの設定をご確認ください。','Unable to save. Check your browser settings.'],saveNoted:['選択内容は保存されています。','Your selections are saved.'],enterUni:['未定を選ぶか、内容を入力してください。','Enter a value or mark it undecided.'],unknownId:['使用できないIDです。','Unknown ID.'],step:['STEP','STEP'],basic:['基本情報','Basic information'],purpose:['相談目的','Consultation goal'],university:['大学情報','University'],interests:['分野・職業','Subjects & careers'],universityReason:['大学一致','University match'],facultyReason:['学部一致','Faculty match'],deptReason:['学科一致','Department match'],topicReason:['専門分野一致','Subject match'],careerReason:['職業一致','Career match'],otherReason:['自由記入と一致','Custom field match'],matchedAll:['大学条件がすべて一致','All university fields match'],partialUni:['大学情報の一部が一致','Partial university match'],relatedOnly:['専門分野・職業のみ一致','Subject/career match only'],noUniMatch:['大学に直接一致する先生はいません。関連分野でも検索してください。','No direct university matches. Try related subjects.'],consultation:['相談目的','Consultation purpose'],uniInfo:['大学情報','University information'],subjectInfo:['興味分野','Subjects of interest'],careerInfo:['目指す職業','Career interests'],previewDetails:['先生の登録情報と一致した理由','View profile and match reasons'],teacherMessage:['Teams用の申込文を作る','Create Teams message'],teacherScheduleBtn:['この先生の予定表を見る','View this teacher’s schedule'],closeSchedule:['予定表を閉じる','Hide schedule'],scheduleSelect:['希望日時を選択してください。','Choose a preferred time.'],timeSelected:['選択した日時','Selected time'],needTime:['○または△から日時を選んでください。','Select a ○ or △ slot.'],messagePrepared:['Teams用の文面を作成しました。','Teams message prepared.'],copyDone:['コピーしました。','Copied.'],copyManual:['コピーできませんでした。文章を選択してコピーしてください。','Automatic copy failed. Please select and copy the text manually.'],profileEmpty:['該当する登録情報がありません。','No entries yet.'],remove:['削除','Remove'],requestDelete:['削除申請','Request removal'],requested:['申請済み','Requested'],approve:['承認','Approve'],reject:['却下','Reject'],catalogCategory:['大分類','Category'],catalogSubcategory:['中分類','Subcategory'],catalogTopic:['詳細分野','Specific subject'],catalogQualification:['資格・検定','Qualification'],catalogStatus:['項目を登録しました。','Item added.'],duplicate:['同じ名前の項目があります。','An item with this name already exists.'],needLabel:['項目名を入力してください。','Enter an item name.'],needParent:['追加先の分類を選んでください。','Select a parent category.'],needSupport:['大学・学部・学科を一つ以上入力してください。','Enter at least a university, faculty, or department.'],needHistory:['大学名と専攻を入力してください。','Enter a university and major.'],supportTag:['相談対応大学','University advisory scope'],historyTag:['学習歴','Academic history'],sourceTag:['知識の根拠','Source of knowledge'],sortInfo:['相談目的と登録された対応範囲・経験に基づく順序','Ranked by relevance to the consultation goal and registered experience'],noTopics:['専門分野は未選択です。','No subjects selected.'],showing:['表示','Showing'],topicTotal:['登録件数','Total'],nextWeek:['次の週','Next week'],prevWeek:['前の週','Previous week'],weekThis:['今週','This week'],slotDemo:['予定表は架空の端末内デモです。実際の空き時間を示すものではありません。','Schedule is fictional, local-only demo data. It does not reflect actual availability.'],requestTime:['この日時でTeams文面を作成','Create Teams message for this time'],scheduleUnknown:['△は先生への確認が必要です。希望日時を選んでも予約は確定しません。最終調整はTeamsで行ってください。','△ requires confirmation from the teacher. Use Teams to confirm the meeting; choosing a time does not book it.'],testOnly:['試作用','Demo only'],studentHome:['生徒ホーム','Student home'],teacherHome:['先生ホーム','Teacher home'],adminHome:['管理者ホーム','Admin home'],studentHomeDesc:['基本情報から順番に確認し、条件に合う先生を探します。','Review your details step by step and search for teachers.'],teacherHomeDesc:['専門分野・大学対応情報・学習歴を登録します。','Manage subjects, university knowledge, and academic history.'],adminHomeDesc:['テストデータと項目の削除申請を管理します。','Manage test accounts and catalog removal requests.'],startStudent:['先生を探す','Find a teacher'],openTeacher:['先生画面を開く','Open teacher view'],openAdmin:['管理画面を開く','Open admin'],studentAbout:['大学・学部・学科、興味分野、職業から非AIで先生を探し、Teamsへの申込文を生成します。','Rule-based matching using university, faculty, department, subjects, and careers. Create a message to send via Teams.'],teacherAboutText:['専門分野を複数選び、専攻歴と相談対応できる範囲を別々に登録します。','Select multiple fields and record academic history separately from subjects you can advise on.'],adminAbout:['学校での運用には正式な本人認証と共有データベースが必要です。','Real deployment requires secure authentication and a shared database.'],studentGroup:['生徒','Student'],teacherGroup:['先生','Teacher'],adminGroup:['管理者','Admin'],purposeRequired:['相談目的を選択してください。','Choose a consultation goal.'],searchNeeded:['大学情報、専門分野、職業のいずれかを入力してください。','Enter at least a university detail, subject, or career.'],currentSearch:['検索条件','Search criteria'],emptyList:['まだ登録がありません。','Nothing registered yet.'],setYear:['確認年','Checked'],consultKind:['相談範囲','Scope'],sourcePersonal:['自身の経験','Personal experience'],dataNotSync:['別端末では共有されません。','Not shared across devices.'],langHeading:['表示言語','Display language']};
let lang='ja';
const t=k=>{const d=DICT[k];return d?d[lang==='ja'?0:1]:k};
const translatePair=(arr,key=1)=>arr.find(a=>a[0]===key);
const pairLabel=(pairs,id)=>{const p=pairs.find(x=>x[0]===id);return p?(p[lang==='ja'?1:2]||p[1]):id};
const catLabel=id=>{const c=allCategories().find(x=>x.id===id);return c?(lang==='ja'?c.ja:c.en||c.ja):id};
const topicLabel=x=>(lang==='ja'?x.ja:x.en||x.ja);
const careerLabel=x=>(lang==='ja'?x.ja:x.en||x.ja);
const academicYear=()=>{const d=new Date();return d.getFullYear()-(d.getMonth()<3?1:0)};
const baseTopics=RAW_TOPICS.map((x,i)=>({id:'topic'+i,ja:x[1],en:x[0],groups:x[2].split(','),kind:'topic'}));
const QUAL_GROUPS=['literature,education','literature,business','business','it','it','design','design,architecture','architecture','education','health','education','science,economics'];const baseQuals=QUALIFICATIONS.map((x,i)=>({id:'qual'+i,ja:x[0],en:x[1],groups:QUAL_GROUPS[i].split(','),kind:'qualification'}));
const careers=RAW_CAREERS.map((x,i)=>({id:'career'+i,groupJa:x[0],groupEn:x[1],ja:x[2],en:x[3]}));
const seedTeachers=[
 {id:'T1001',name:'経済担当A先生（架空）',nameEn:'Economics Teacher A (demo)',purposes:['university','gradjob'],topicIds:['Microeconomics','Macroeconomics','Behavioral economics','Career guidance'],careers:['経営者','金融アナリスト'],intro:'経済学部の進学指導や学習内容について相談できます。',introEn:'Offers guidance on economics programs.',academic:[{university:'架空大学',major:'経済学',type:'primary',note:''}],support:[{uni:'立教大学',fac:'経済学部',dep:'',kind:'admissions',source:'guidance',year:'2026'}]},
 {id:'T1002',name:'舞台担当B先生（架空）',nameEn:'Theatre Teacher B (demo)',purposes:['university','gradjob'],topicIds:['Acting','Voice acting','Performing arts education','Theatre direction'],careers:['声優','俳優'],intro:'舞台芸術・演技分野への進学について相談できます。',introEn:'Advises on performing arts and acting.',academic:[{university:'Demo Arts College',major:'Theatre',type:'primary',note:''}],support:[{uni:'桜美林大学',fac:'芸術文化学群',dep:'',kind:'admissions',source:'guidance',year:'2026'}]},
 {id:'T1003',name:'デザイン担当C先生（架空）',nameEn:'Design Teacher C (demo)',purposes:['university','gradjob'],topicIds:['Interior design','Spatial design','Architectural design','Color theory'],careers:['インテリアデザイナー','建築士'],intro:'インテリア・住環境に関する相談に対応します。',introEn:'Supports interior and spatial design interests.',academic:[{university:'Sample University',major:'Nursing',type:'former',note:'専攻変更（架空）'},{university:'Sample University',major:'Interior Design',type:'primary',note:''}],support:[{uni:'',fac:'デザイン学部',dep:'インテリアデザイン学科',kind:'study',source:'academic',year:'2025'}]},
 {id:'T1004',name:'情報担当D先生（架空）',nameEn:'IT Teacher D (demo)',purposes:['university','hsjob','gradjob'],topicIds:['Programming','Data science','Artificial intelligence','Statistics'],careers:['プログラマー','データサイエンティスト'],intro:'情報系の学部・職業相談に対応できます。',introEn:'Advises on IT studies and careers.',academic:[{university:'Demo Tech University',major:'Computer Science',type:'primary',note:''}],support:[{uni:'',fac:'情報学部',dep:'',kind:'general',source:'guidance',year:'2026'}]},
 {id:'T1005',name:'医療担当E先生（架空）',nameEn:'Health Teacher E (demo)',purposes:['university','hsjob','gradjob'],topicIds:['Nursing','Medicine','Public health','Social welfare'],careers:['看護師','医師'],intro:'医療・看護・福祉系進学の相談ができます。',introEn:'Supports healthcare and nursing pathways.',academic:[{university:'Sample Nursing School',major:'Nursing',type:'primary',note:''}],support:[{uni:'',fac:'看護学部',dep:'',kind:'admissions',source:'guidance',year:'2026'}]} ];
function prepTeacher(x){return {id:x.id,name:x.name,nameEn:x.nameEn||'',purposes:x.purposes||[],topicIds:baseTopics.filter(s=>(x.topicIds||[]).includes(s.en)).map(s=>s.id),careerIds:careers.filter(c=>(x.careers||[]).includes(c.ja)).map(c=>c.id),freeTopics:'',freeCareers:'',intro:x.intro||'',introEn:x.introEn||'',publicNote:'',academic:x.academic||[],support:x.support||[]}}
function defaultDb(){return {teachers:seedTeachers.map(prepTeacher),studentIds:['S1001','S1002'],categories:[],subcategories:[],customItems:[],deletionRequests:[],schedule:{}}}
function readDb(){
 const d=JSON.parse(localStorage.getItem(KEY)||'null');
 if(d===null)return defaultDb();
 if(!Array.isArray(d.teachers)||!Array.isArray(d.studentIds))throw new Error('Invalid database');
 for(const key of ['categories','subcategories','customItems','deletionRequests'])if(!Array.isArray(d[key]))d[key]=[];
 if(!d.schedule||typeof d.schedule!=='object')d.schedule={};
 return d;
}
function loadDb(){
 try{return readDb()}catch(e){return defaultDb()}
}
let db=loadDb();
function updateDb(change){
 try{
  const next=readDb();
  if(change(next)===false)return false;
  localStorage.setItem(KEY,JSON.stringify(next));
  db=next;
  return true;
 }catch(e){return false}
}
function showSaveResult(id,saved){
 setStatus(id,saved?t('saved'):t('saveFailed'),!saved);
 return saved;
}
function studentKey(id=session.id){return STUDENT_PREFIX+id}
function readStudentProfile(id){
 const ownProfile=session?.role==='student'&&session.id===id;
 if(!ownProfile&&session?.role!=='admin')return null;
 return JSON.parse(localStorage.getItem(studentKey(id))||'null');
}
function blankStudent(){return {name:'',grade:'',klass:'',purpose:'',universityIntent:'admissions',uni:{uni:'',fac:'',dep:''},topicIds:[],careerIds:[],freeTopics:'',freeCareers:'',year:academicYear()}}
function loadStudent(){
 try{
  const raw=readStudentProfile(session.id);
  if(raw&&typeof raw.name==='string'){
   return {...blankStudent(),...raw,uni:{...blankStudent().uni,...(raw.uni||{})},
    topicIds:validTopicIds(raw.topicIds,db),careerIds:Array.isArray(raw.careerIds)?raw.careerIds:[]};
  }
 }catch(e){}
 return blankStudent();
}
let session=null;let adminRosterKind=null;let student=blankStudent();let active='login',step=1,teacherDraft=null,selectedTime=null,openedSchedule=null,weekOffset=0;
const show=(id,on)=>$(id)?.classList.toggle('hide',!on);
function setStatus(id,s,err=false){const el=$(id);if(!el)return;el.textContent=s||'';el.classList.toggle('error',err)}
function saveStudent(statusId){
 let saved=false;
 try{
  const current=readDb();
  const topicIds=validTopicIds(student.topicIds,current);
  if(topicIds.length!==student.topicIds.length)student.topicIds=topicIds;
  student.year=academicYear();
  localStorage.setItem(studentKey(),JSON.stringify(student));
  saved=true;
 }catch(e){}
 return showSaveResult(statusId,saved);
}
function allCategories(){return [...CATEGORIES.map(x=>({id:x[0],ja:x[1],en:x[2]})),...db.categories]}
function allTopics(data=db){return [...baseTopics,...baseQuals,...data.customItems.filter(x=>x.kind==='topic'||x.kind==='qualification')]}
function validTopicIds(ids,data){
 const valid=new Set(allTopics(data).map(item=>item.id));
 return Array.isArray(ids)?ids.filter(id=>valid.has(id)):[];
}
function allChoices(){return allTopics()}
function findTopic(id){return allTopics().find(x=>x.id===id)}
function findCareer(id){return careers.find(x=>x.id===id)}
function opt(select,items,prompt,selected){select.replaceChildren();select.add(new Option(prompt,''));for(const item of items){select.add(new Option(item.label,item.value))}if(selected!==undefined)select.value=selected}
function node(tag,cls,txt){const el=document.createElement(tag);if(cls)el.className=cls;if(txt!==undefined)el.textContent=txt;return el}
function addBtn(text,fn,cls='btn secondary sm'){const b=node('button',cls,text);b.type='button';b.addEventListener('click',fn);return b}
function fillStatic(){document.documentElement.lang=lang;document.querySelectorAll('[data-i18n]').forEach(el=>{if(el.id==='brand')return;el.textContent=t(el.dataset.i18n)});const brand=document.querySelector('.brand');brand.firstChild.textContent=t('brand');document.querySelectorAll('[data-placeholder]').forEach(el=>el.placeholder=t(el.dataset.placeholder));$('version-label').textContent='A / v1.0'.replace('A',EDITION);$('lang-ja').classList.toggle('current',lang==='ja');$('lang-en').classList.toggle('current',lang==='en');$('lang-ja').setAttribute('aria-pressed',lang==='ja');$('lang-en').setAttribute('aria-pressed',lang==='en');$('footer').textContent=(lang==='ja'?'非AI・端末内デモ':'Rule-based local-only demo')+' · Edition '+EDITION+' v1.0';$('nav-back').textContent=t('back');$('nav-home').textContent=t('home');}
function roleText(role){return t(role==='student'?'studentGroup':role==='teacher'?'teacherGroup':'adminGroup')}
function view(page){
 if(page!=='login'&&!session)return;
 if(page==='admin-roster'&&(session?.role!=='admin'||!adminRosterKind))return;
 if(active==='admin-roster'&&page!=='admin-roster'){
  adminRosterKind=null;
  $('admin-roster-rows').replaceChildren();
  $('admin-roster-count').textContent='';
  setStatus('admin-roster-status','');
  show('admin-roster-table',false);
 }
 active=page;document.querySelectorAll('section.screen').forEach(el=>el.classList.toggle('active',el.id===page));show('session-strip',!!session);show('bottom-nav',!!session&&page!=='login');document.body.classList.toggle('with-nav',!!session&&page!=='login');$('session-label').textContent=session?roleText(session.role)+' / '+session.id+' ('+t('testOnly')+')':'';refreshNav();window.scrollTo(0,0)}
function refreshNav(){const back=$('nav-back'),next=$('nav-next');back.disabled=active==='home'||active==='login';next.disabled=active==='login'||active==='teacher'||active==='admin'||active==='admin-roster'||(active==='student'&&step===4);next.textContent=active==='student'&&step===3?t('searchTeachers'):t('next')}
function renderHome(){if(!session)return;const p=session.role;const key=p==='student'?'student':p==='teacher'?'teacher':'admin';$('home-title').textContent=t(key+'Home');$('home-desc').textContent=t(key+'HomeDesc');$('home-open').textContent=t(p==='student'?'startStudent':p==='teacher'?'openTeacher':'openAdmin');$('home-about').textContent=t(p==='student'?'studentAbout':p==='teacher'?'teacherAboutText':'adminAbout');}
function enterMain(){if(!session)return;db=loadDb();if(session.role==='student'){enterStudent();return}if(session.role==='teacher'){if(!Object.keys(teacherEntryEdits).length)teacherDraft=deep(db.teachers.find(x=>x.id===session.id)||db.teachers[0]);renderTeacher();view('teacher');return}renderAdmin();view('admin')}
function enterStudent(){openedSchedule=null;selectedTime=null;weekOffset=0;student=loadStudent();if(student.year!==academicYear()){student.grade='';student.klass='';show('new-year-msg',true)}else show('new-year-msg',false);fillStudentIdentity();step=1;renderStep();view('student')}
function login(id){const x=clean(id).toUpperCase();let role='';if(db.studentIds.includes(x))role='student';else if(db.teachers.some(u=>u.id===x))role='teacher';else if(x==='A1001')role='admin';if(!role){setStatus('login-msg',t('unknownId'),true);return}session={id:x,role};try{sessionStorage.setItem(SKEY,x)}catch(e){}setStatus('login-msg','');renderHome();view('home')}
function logout(){if(session?.role==='teacher')resetTeacherEntryForms();session=null;teacherDraft=null;try{sessionStorage.removeItem(SKEY)}catch(e){}view('login')}
function fillStudentIdentity(){$('student-name').value=student.name;$('student-class').value=student.klass;opt($('student-grade'),['中学1年','中学2年','中学3年','高校1年','高校2年','高校3年'].map((x,i)=>({value:x,label:lang==='ja'?x:['Junior high 1','Junior high 2','Junior high 3','High school 1','High school 2','High school 3'][i]})),t('selectAtLeast'),student.grade)}
function stages(){return student.purpose==='hsjob'?[1,2,3]:[1,2,2.5,3]}
function renderStep(){const stagesNow=stages(),labels={1:t('basic'),2:t('purpose'),2.5:t('university'),3:t('interests')};for(const n of [1,2,2.5,3,4])$('step-'+(n===2.5?'uni':n)).classList.toggle('active',step===n);const prog=$('progress');prog.replaceChildren();stagesNow.forEach((n,i)=>{const s=node('span','bar'+(i<=stagesNow.indexOf(step)||step===4?' on':''));prog.append(s)});prog.append(node('span','label',step===4?t('resultsTitle'):(stagesNow.indexOf(step)+1)+' / '+stagesNow.length+' '+labels[step]));for(const n of stagesNow){const el=$('step-label-'+(n===2.5?'uni':n));if(el)el.textContent=t('step')+' '+(stagesNow.indexOf(n)+1)+' / '+stagesNow.length}if(step===2)renderPurposes();if(step===2.5)renderStudentUni();if(step===3){renderStudentSearch();}if(step===4)renderResults();refreshNav();window.scrollTo(0,0)}
function nextStudent(){
 if(step===1){
  const name=clean($('student-name').value),grade=$('student-grade').value,klass=clean($('student-class').value);
  if(!name||!grade||!klass){setStatus('student-identity-status',t('requiredIdentity'),true);return}
  Object.assign(student,{name,grade,klass});
  if(!saveStudent('student-identity-status'))return;
  step=2;
 }else if(step===2){
  if(!student.purpose){alert(t('purposeRequired'));return}
  if(!saveStudent('purpose-msg'))return;
  step=student.purpose==='hsjob'?3:2.5;
 }else if(step===2.5){
  for(const field of ['uni','fac','dep']){
   const input=$('student-uni-'+field),cb=$('student-uni-'+field+'-undecided');
   if(!cb.checked&&!clean(input.value)){setStatus('university-msg',t('enterUni'),true);input.focus();return}
   student.uni[field]=cb.checked?'':clean(input.value);
  }
  if(!saveStudent('university-msg'))return;
  step=3;
 }else if(step===3){
  if(!hasCriteria()){setStatus('student-search-status',t('searchNeeded'),true);return}
  if(!saveStudent('student-search-status'))return;
  step=4;
 }
 renderStep();
}
function hasCriteria(){return (student.purpose!=='hsjob'&&Object.values(student.uni).some(Boolean))||student.topicIds.length>0||student.careerIds.length>0||lines(student.freeTopics).length>0||lines(student.freeCareers).length>0}
function backStudent(){if(step===1){view('home');return}if(step===4)step=3;else if(step===3)step=student.purpose==='hsjob'?2:2.5;else if(step===2.5)step=2;else step=1;renderStep()}
function renderPurposes(){const host=$('purpose-choices');host.replaceChildren();for(const p of PURPOSES){const btn=node('button','choice'+(student.purpose===p[0]?' active':''));btn.type='button';btn.setAttribute('aria-pressed',student.purpose===p[0]);btn.append(node('strong','',lang==='ja'?p[1]:p[2]));const sub=p[0]==='university'?['大学や入試を相談する','Discuss universities and admissions']:p[0]==='hsjob'?['高校卒業後の就職先を相談する','Discuss employment after high school']:['将来の職業・学びを相談する','Discuss future career and studies'];btn.append(node('span','',sub[lang==='ja'?0:1]));btn.onclick=()=>{student.purpose=p[0];saveStudent('purpose-msg');renderPurposes()};host.append(btn)}renderUniversityIntent()}
function renderUniversityIntent(){
 const select=$('student-university-intent');
 show('student-intent-field',student.purpose==='university');
 opt(select,[{value:'admissions',label:t('admissionsIntent')},{value:'campus',label:t('campusIntent')}],
  t('selectAtLeast'),student.universityIntent==='campus'?'campus':'admissions');
 select.options[0].disabled=true;
 select.onchange=()=>{student.universityIntent=select.value;saveStudent('purpose-msg')};
}
function renderStudentUni(){const host=$('student-uni-fields');host.replaceChildren();for(const [key,label] of [['uni','uniName'],['fac','faculty'],['dep','department']]){const field=node('div','university-row');const lbl=node('label','label',t(label));lbl.setAttribute('for','student-uni-'+key);field.append(lbl);const grid=node('div','row');const input=node('input','control');input.id='student-uni-'+key;input.maxLength=80;input.style.flex='1 1 225px';input.value=student.uni[key]||'';const cbLbl=node('label','undecided'),cb=node('input');cb.type='checkbox';cb.id='student-uni-'+key+'-undecided';cb.checked=!input.value;input.disabled=cb.checked;cbLbl.append(cb,document.createTextNode(t('undecided')));cb.onchange=()=>{input.disabled=cb.checked;if(cb.checked){input.value='';student.uni[key]=''}else input.focus();saveStudent('university-msg')};input.oninput=()=>{student.uni[key]=clean(input.value);saveStudent('university-msg')};grid.append(input,cbLbl);field.append(grid);host.append(field)}}
function fillCategories(select){const old=select.value;opt(select,allCategories().map(c=>({value:c.id,label:catLabel(c.id)})),t('allCats'),old)}
function fillCareers(select){const old=select.value,groups=[...new Map(careers.map(c=>[c.groupJa,[c.groupJa,c.groupEn]])).values()];opt(select,groups.map(g=>({value:g[0],label:lang==='ja'?g[0]:g[1]})),t('allCareers'),old)}
function renderCheckboxList(kind,who){const isTopic=kind==='topic',s=who==='student'?student:teacherDraft,host=$(who+'-'+(isTopic?'topic':'career')+'-list'),query=norm($(who+'-'+(isTopic?'topic':'career')+'-query').value),category=$(who+'-'+(isTopic?'category':'career-cat')).value,items=isTopic?allChoices():careers,sel=isTopic?s.topicIds:s.careerIds;host.replaceChildren();const matching=items.filter(x=>(!category||(isTopic?x.groups.includes(category):x.groupJa===category))&&(!query||norm(x.ja).includes(query)||norm(x.en).includes(query))).sort((a,b)=>topicLabel(a).localeCompare(topicLabel(b),lang==='ja'?'ja':'en'));for(const x of matching.slice(0,140)){const lab=node('label','check'),cb=node('input');cb.type='checkbox';cb.checked=sel.includes(x.id);cb.onchange=()=>{const arr=isTopic?s.topicIds:s.careerIds;const index=arr.indexOf(x.id);if(cb.checked&&index<0)arr.push(x.id);if(!cb.checked&&index>=0)arr.splice(index,1);renderSelectedChips(who,kind);if(who==='student')saveStudent('student-search-status')};lab.append(cb,node('span','',isTopic?topicLabel(x):careerLabel(x)));host.append(lab)}if(!matching.length)host.append(node('div','empty',t('noHits')));if(isTopic)$(who+'-topic-count').textContent=t('showing')+' '+Math.min(matching.length,140)+' / '+t('topicTotal')+' '+items.length}
function renderSelectedChips(who,kind){const s=who==='student'?student:teacherDraft,isTopic=kind==='topic',ids=isTopic?s.topicIds:s.careerIds,host=$(who+'-'+(isTopic?'topic':'career')+'-selected');host.replaceChildren();for(const id of ids){const x=isTopic?findTopic(id):findCareer(id);if(!x)continue;const c=node('span','chip');c.append(document.createTextNode(isTopic?topicLabel(x):careerLabel(x)));const b=node('button','','×');b.type='button';b.setAttribute('aria-label',t('remove'));b.onclick=()=>{const currentIds=isTopic?s.topicIds:s.careerIds;const i=currentIds.indexOf(id);if(i>=0)currentIds.splice(i,1);renderCheckboxList(kind,who);renderSelectedChips(who,kind);if(who==='student')saveStudent('student-search-status')};c.append(b);host.append(c)}if(ids.length===0)host.append(node('span','small',isTopic?t('noTopics'):t('none')));if(who==='teacher')renderTeacherExperience(kind)}
function renderTeacherExperience(kind){
 const isTopic=kind==='topic';
 const host=$('teacher-'+kind+'-experience');
 const field=isTopic?'practiceTopicIds':'experiencedCareerIds';
 const items=(isTopic?teacherDraft.topicIds:teacherDraft.careerIds)
  .map(isTopic?findTopic:findCareer).filter(item=>item&&item.kind!=='qualification');
 const selected=new Set(teacherDraft[field]||[]);
 host.replaceChildren();
 for(const item of items){
  const label=node('label','check'),checkbox=node('input');
  checkbox.type='checkbox';
  checkbox.checked=selected.has(item.id);
  checkbox.onchange=()=>{
   const current=new Set(teacherDraft[field]||[]);
   if(checkbox.checked)current.add(item.id);
   else current.delete(item.id);
   teacherDraft[field]=[...current];
  };
  label.append(checkbox,node('span','',t(isTopic?'topicPractice':'careerPractice')+'：'+(isTopic?topicLabel(item):careerLabel(item))));
  host.append(label);
 }
}
function renderStudentSearch(){const uni=(student.purpose==='hsjob'?[]:Object.entries(student.uni).filter(([k,v])=>v).map(([k,v])=>v));$('student-condition-summary').textContent=t('currentSearch')+'：'+(uni.length?uni.join(' / '):t('none'))+' · '+pairLabel(PURPOSES,student.purpose);for(const kind of ['topic','career']){const s=kind==='topic'?'student-category':'student-career-cat';if(kind==='topic')fillCategories($(s));else fillCareers($(s));renderCheckboxList(kind,'student');renderSelectedChips('student',kind)}$('student-free-topics').value=student.freeTopics||'';$('student-free-careers').value=student.freeCareers||'';}
const recommendationPlaceFields=[['uni','uniName'],['fac','faculty'],['dep','department']];
function recommendationPlaceState(states,field){
 const state=states[field];
 const outsideScope=(field!=='uni'&&states.uni==='different')||(field==='dep'&&states.fac==='different');
 return outsideScope&&['exact','partial'].includes(state)?'outOfScope':state;
}

function recommendationContent(result){
 const {record,states,wide}=result.uni;
 const scope=[],matches=[],evidence=[],missing=[],checks=[];
 const stateList=recommendationPlaceFields.map(([field,label])=>[field,label,recommendationPlaceState(states,field)]);
 const exact=stateList.filter(([, ,state])=>state==='exact');
 if(exact.length)matches.push(exact.map(([field,label])=>t(label)+'：'+record[field]).join(' / '));
 if(wide)scope.push(t('universityWideReason'));
 const kind=SUPPORT_KINDS.find(item=>item[0]===record?.kind);
 const source=SOURCE_TYPES.find(item=>item[0]===record?.source);
 const compatible=exact.length>0&&!stateList.some(([, ,state])=>['partial','different','outOfScope'].includes(state));
 if(compatible&&kind&&!wide){
  const place=[record.uni,record.fac,record.dep].filter(Boolean).join(' / ');
  scope.push(pairLabel(SUPPORT_KINDS,record.kind)+'（'+place+'）');
 }
 if(compatible&&source)evidence.push(pairLabel(SOURCE_TYPES,record.source));
 if(compatible&&kind&&!record.source)missing.push(t('recommendationMissingSource'));
 for(const [,label,state] of stateList)if(state==='unregistered')missing.push(t(label));
 if(stateList.some(([, ,state])=>state==='different'))checks.push(t('recommendationDifferent'));
 if(stateList.some(([, ,state])=>state==='partial'))checks.push(t('recommendationPartial'));

 for(const item of result.topicMatches){
  const label=item.id?topicLabel(findTopic(item.id)):item.label;
  scope.push(t(item.qualification?'recommendationScopeQualification':'recommendationScopeTopic')+'：'+label);
  matches.push(label);
  if(item.practical)evidence.push(t('topicPractice')+'：'+label);
 }
 for(const item of result.careerMatches){
  const label=item.id?careerLabel(findCareer(item.id)):item.label;
  scope.push(t('recommendationScopeCareer')+'：'+label);
  matches.push(label);
  if(item.practical)evidence.push(t('careerPractice')+'：'+label);
 }

 return {scope,matches,evidence,missing,checks};
}

function renderRecommendationOverview({scope,matches,evidence,missing,checks}){
 const overview=node('dl','recommendation-overview');
 const add=(heading,items,fallback)=>{
  if(!items.length&&!fallback)return;
  const row=node('div','recommendation-row');
  row.append(node('dt','',t(heading)));
  const isMissing=heading==='recommendationGaps';
  const description=node('dd','',items.length?items.join(lang==='ja'?' ／ ':' · '):t(fallback));
  if(isMissing)description.append(node('span','recommendation-note',t('recommendationGapNote')));
  row.append(description);
  overview.append(row);
 };
 add('recommendationScope',scope,'recommendationUnknownScope');
 add('recommendationMatch',matches);
 add('recommendationEvidence',evidence,'recommendationUnknownEvidence');
 add('recommendationGaps',missing);
 add('recommendationCheck',checks);
 return overview;
}

function renderRecommendationReasons(result){
 const reasons=node('div','reasons');
 const add=text=>reasons.append(node('span','reason',text));
 const stateKeys={exact:'placeExact',partial:'placePartial',unregistered:'placeUnregistered',
  different:'placeDifferent',outOfScope:'placeOutOfScope',unspecified:'placeUnspecified'};
 for(const [field,label] of recommendationPlaceFields){
  const state=recommendationPlaceState(result.uni.states,field);
  if(state==='unspecified')continue;
  const registered=result.uni.record?.[field];
  const stateKey=stateKeys[state];
  add(t(label)+'：'+t(stateKey)+(registered?'（'+registered+'）':''));
 }
 if(result.uni.states.uni==='different'||result.uni.states.fac==='different')add(t('placeConflictContext'));
 if(result.uni.wide)add(t('universityWideReason'));
 if(result.uni.kindPoints>0)add(t('supportKindReason')+'：'+pairLabel(SUPPORT_KINDS,result.uni.record.kind));
 if(result.uni.sourcePoints>0)add(t('supportEvidence')+'：'+pairLabel(SOURCE_TYPES,result.uni.record.source));
 for(const item of result.topicMatches){
  const label=item.id?topicLabel(findTopic(item.id)):item.label;
  add(t(item.qualification?'qualificationReason':'topicReason')+'：'+label);
  if(item.practical)add(t('topicPractice')+'：'+label);
 }
 for(const item of result.careerMatches){
  const label=item.id?careerLabel(findCareer(item.id)):item.label;
  add(t('careerKnowledgeReason')+'：'+label);
  if(item.practical)add(t('careerPractice')+'：'+label);
 }
 return reasons;
}
function renderResults(){
 show('teams-box',false);
 const results=Matching.rank(student,db.teachers,allTopics(),careers);
 const host=$('match-results');
 host.replaceChildren();
 const conditions=[
  ...(student.purpose==='hsjob'?[]:Object.values(student.uni).filter(Boolean)),
  ...student.topicIds.map(id=>findTopic(id)).filter(Boolean).map(topicLabel),
  ...student.careerIds.map(id=>findCareer(id)).filter(Boolean).map(careerLabel),
  ...lines(student.freeTopics),...lines(student.freeCareers)
 ];
 $('match-summary').textContent=t('currentSearch')+'：'+(conditions.join(' / ')||t('none'))+' · '+t('sortInfo');
 if(!results.length)host.append(node('div','empty',t('noHits')));
 renderRelatedResults(results);
 for(const result of results){
  const teach=result.teacher;
  const card=node('article','teacher-result');
  const header=node('div','title-line');
  const badge=result.uni.score?(result.uni.all?'matchedAll':'partialUni'):'relatedOnly';
  header.append(node('h3','',lang==='en'&&teach.nameEn?teach.nameEn:teach.name));
  header.append(node('span','pill '+(result.uni.all&&result.uni.score?'good':''),t(badge)));
  card.append(header);
  if(teach.intro||teach.introEn){
   card.append(node('p','recommendation-intro',lang==='en'?(teach.introEn||teach.intro):(teach.intro||teach.introEn)));
  }
  const content=recommendationContent(result);
  if(content.scope.length)card.append(node('p','recommendation-brief',content.scope[0]));
  const reasons=node('div','recommendation-details');
  const controls=node('div','recommendation-controls');
  const heading=node('span','',t('recommendationDetails'));
  const panel=node('div','recommendation-panel');
  heading.id='recommendation-heading-'+teach.id;
  panel.id='recommendation-panel-'+teach.id;
  panel.hidden=true;
  panel.append(renderRecommendationOverview(content),renderRecommendationReasons(result));
  const toggle=addBtn(t('recommendationShow'),()=>{
   panel.hidden=!panel.hidden;
   toggle.setAttribute('aria-expanded',String(!panel.hidden));
   toggle.textContent=t(panel.hidden?'recommendationShow':'recommendationClose');
  });
  toggle.setAttribute('aria-expanded','false');
  toggle.setAttribute('aria-controls',panel.id);
  toggle.setAttribute('aria-describedby',heading.id);
  controls.append(heading,toggle);
  reasons.append(controls,panel);
  card.append(reasons);

  card.append(renderResultProfile(teach));
  appendConsultationActions(card,teach);
  host.append(card);
 }
}

function renderRelatedResults(direct){
 const host=$('related-results');
 host.replaceChildren();
 const related=RelatedTeachers.pick(student,db.teachers,allTopics(),careers,direct.map(result=>result.teacher.id));
 if(!related.length)host.append(node('div','empty',t('relatedEmpty')));
 for(const {teacher,reasons} of related){
  const card=node('article','teacher-result');
  const header=node('div','title-line');
  header.append(node('h3','',lang==='en'&&teacher.nameEn?teacher.nameEn:teacher.name),node('span','pill',t('relatedBadge')));
  card.append(header);
  for(const {query,evidence,why} of reasons){
   const fact=evidence.record
    ? [evidence.record.uni,evidence.record.fac,evidence.record.dep].filter(Boolean).join(' / ')+'（'+
      pairLabel(SUPPORT_KINDS,evidence.record.kind)+'・'+pairLabel(SOURCE_TYPES,evidence.record.source)+'）'
    : t(evidence.type==='topic'?'recommendationScopeTopic':'recommendationScopeCareer')+'：'+(lang==='en'?evidence.en:evidence.ja);
   const reason=node('dl','related-reason');
   reason.append(node('dt','',t('relatedQuery')),node('dd','',lang==='en'?query.en:query.ja));
   reason.append(node('dt','',t('relatedEvidence')),node('dd','',fact));
   reason.append(node('dt','',t('relatedWhy')),node('dd','',why[lang==='en'?1:0]));
   card.append(reason);
  }
  card.append(renderResultProfile(teacher));
  appendConsultationActions(card,teacher);
  host.append(card);
 }
}

function renderResultProfile(teach){
  const details=node('details');
  details.append(node('summary','',t('recommendationProfile')));
  const topics=(teach.topicIds||[]).map(id=>findTopic(id)).filter(Boolean).map(topicLabel);
  const roles=(teach.careerIds||[]).map(id=>findCareer(id)).filter(Boolean).map(careerLabel);
  details.append(node('p','',t('topicSelectTitle')+'：'+(topics.join('、')||t('none'))));
  details.append(node('p','',t('careerTitle')+'：'+(roles.join('、')||t('none'))));
  for(const rec of teach.support||[]){
   const place=[rec.uni,rec.fac,rec.dep].filter(Boolean).join(' / ');
   const labels=[place,rec.scope==='university'?t('universityWideReason'):'',
    pairLabel(SUPPORT_KINDS,rec.kind),pairLabel(SOURCE_TYPES,rec.source)].filter(Boolean);
   details.append(node('p','',t('supportTag')+'：'+labels.join(' ｜')));
  }
  for(const rec of teach.academic||[]){
   details.append(node('p','',t('historyTag')+'：'+[rec.university,rec.major].filter(Boolean).join(' / ')+' ｜'+pairLabel(STUDY_TYPES,rec.type)));
  }
  if(teach.publicNote)details.append(node('p','',teach.publicNote));
  return details;

}

function appendConsultationActions(card,teach){
  const actions=node('div','row');
  if(EDITION==='B'){
   actions.append(addBtn(t('teacherScheduleBtn'),()=>{
    openedSchedule=openedSchedule===teach.id?null:teach.id;
    selectedTime=null;
    weekOffset=0;
    renderResults();
    if(openedSchedule)$('schedule-for-'+teach.id)?.scrollIntoView({behavior:'smooth',block:'nearest'});
   },'btn secondary teacher-schedule-button'));
  }else actions.append(addBtn(t('teacherMessage'),()=>prepareTeams(teach)));
  card.append(actions);
  if(EDITION==='B'&&openedSchedule===teach.id){
   const panel=node('div','');
   panel.id='schedule-for-'+teach.id;
   card.append(panel);
   renderSchedule(panel,teach.id,false);
  }
}

function localDate(d){return lang==='ja'?`${d.getFullYear()}年${d.getMonth()+1}月${d.getDate()}日`:`${d.getFullYear()}-${String(d.getMonth()+1).padStart(2,'0')}-${String(d.getDate()).padStart(2,'0')}`}
const DAYS_JA=['日','月','火','水','木','金','土'],DAYS_EN=['Sun','Mon','Tue','Wed','Thu','Fri','Sat'];
function dateKey(d){return d.getFullYear()+'-'+String(d.getMonth()+1).padStart(2,'0')+'-'+String(d.getDate()).padStart(2,'0')}
function weekStart(offset){const now=new Date(),d=new Date(now.getFullYear(),now.getMonth(),now.getDate());d.setDate(d.getDate()-(d.getDay()+6)%7+offset*7);return d}
function dateAdd(day,i){const x=new Date(day);x.setDate(x.getDate()+i);return x}
function slotKey(teacherId,date,time){return teacherId+'|'+dateKey(date)+'|'+time}
function defaultAvailability(id,date,index){const h=(id.charCodeAt(id.length-1)+date.getDate()*3+index*7+date.getDay()*11)%13;if(date.getDay()===0)return 'busy';return h<5?'available':h<8?'unknown':'busy'}
const STATES=['available','unknown','busy'],MARKS={available:'○',unknown:'△',busy:'×'};
function availability(id,date,time,index){return db.schedule[slotKey(id,date,time)]||defaultAvailability(id,date,index)}
function renderSchedule(host,teacherId,editing){host.replaceChildren();host.append(node('p','small',t('slotDemo')));const saveStatus=node('p','status');
saveStatus.id='schedule-save-msg';
saveStatus.setAttribute('role','status');
if(editing)host.append(saveStatus);
const start=weekStart(weekOffset),header=node('div','row');header.style.margin='11px 0';header.append(addBtn('‹ '+t('prevWeek'),()=>{weekOffset--;renderSchedule(host,teacherId,editing)}));header.append(node('strong','small',localDate(start)+' — '+localDate(dateAdd(start,6))));header.append(addBtn(t('nextWeek')+' ›',()=>{weekOffset++;renderSchedule(host,teacherId,editing)}));header.append(addBtn(t('weekThis'),()=>{weekOffset=0;renderSchedule(host,teacherId,editing)}));host.append(header);const scroll=node('div','box-scroll'),table=node('table','calendar');const thead=node('thead'),tr=node('tr'),th=node('th','time',lang==='ja'?'時間':'Time');tr.append(th);for(let i=0;i<7;i++){const d=dateAdd(start,i);tr.append(node('th','',`${lang==='ja'?DAYS_JA[d.getDay()]:DAYS_EN[d.getDay()]} ${d.getMonth()+1}/${d.getDate()}`))}thead.append(tr);table.append(thead);const tbody=node('tbody');let index=0;for(let hour=10;hour<17;hour++)for(const minute of [0,15,30,45]){const time=String(hour).padStart(2,'0')+':'+String(minute).padStart(2,'0'),r=node('tr');r.append(node('th','time',time));for(let i=0;i<7;i++){const d=dateAdd(start,i),key=slotKey(teacherId,d,time),initial=defaultAvailability(teacherId,d,index),s=availability(teacherId,d,time,index),cell=node('td'),b=node('button','s-'+s+(editing?' cell-edit':'')+(selectedTime?.key===key?' selected':''),MARKS[s]);b.type='button';b.title=(editing?`${localDate(d)} ${time} : ${MARKS[s]}`:t('scheduleSelect'));b.setAttribute('aria-label',b.title);if(!editing&&(s==='busy'||(new Date(d.getFullYear(),d.getMonth(),d.getDate(),hour,minute)<new Date())))b.disabled=true;b.onclick=()=>{if(editing){const saved=updateDb(data=>{
 const current=data.schedule[key]||initial;
 data.schedule[key]=STATES[(STATES.indexOf(current)+1)%STATES.length];
});
if(saved)renderSchedule(host,teacherId,true);
showSaveResult('schedule-save-msg',saved)}else{selectedTime={key,label:localDate(d)+' '+time,time,mark:MARKS[s]};renderSchedule(host,teacherId,false)}};cell.append(b);r.append(cell)}tbody.append(r);index++}table.append(tbody);scroll.append(table);host.append(scroll);if(!editing){host.append(node('p','small',selectedTime?t('timeSelected')+'：'+selectedTime.label+' '+selectedTime.mark:t('scheduleSelect')));host.append(node('p','small',t('scheduleUnknown')));const b=addBtn(t('requestTime'),()=>{const tch=db.teachers.find(x=>x.id===teacherId);if(!selectedTime){alert(t('needTime'));return}prepareTeams(tch,selectedTime.label+' '+selectedTime.mark)},'btn');b.disabled=!selectedTime;host.append(b)}}
function prepareTeams(teacher,slot=''){const names=[teacher.name,lang==='en'&&teacher.nameEn?teacher.nameEn:''].filter(Boolean);const uni=student.purpose==='hsjob'?t('none'):[student.uni.uni,student.uni.fac,student.uni.dep].filter(Boolean).join(' / ')||t('undecided'),topicText=[...student.topicIds.map(id=>findTopic(id)).filter(Boolean).map(topicLabel),...lines(student.freeTopics)].join('、')||t('none'),careerText=[...student.careerIds.map(id=>findCareer(id)).filter(Boolean).map(careerLabel),...lines(student.freeCareers)].join('、')||t('none');const text=lang==='ja'?`${teacher.name} 先生\n\n進路相談をお願いしたく、ご連絡しました。\n\n氏名：${student.name}\n学年・クラス：${student.grade} ${student.klass}\n相談目的：${pairLabel(PURPOSES,student.purpose)}\n大学・学部・学科：${uni}\n興味分野：${topicText}\n目指す職業：${careerText}${slot?'\n希望日時：'+slot:''}\n\nご都合が合いましたら、相談可能な日時をご教示いただけますと幸いです。\nよろしくお願いいたします。`:`Dear ${teacher.nameEn||teacher.name},\n\nI would like to request a school guidance consultation.\n\nName: ${student.name}\nGrade / class: ${student.grade} ${student.klass}\nConsultation goal: ${pairLabel(PURPOSES,student.purpose)}\nUniversity / faculty / department: ${uni}\nSubjects: ${topicText}\nCareer interests: ${careerText}${slot?'\nPreferred date and time: '+slot:''}\n\nCould you please let me know if a meeting is possible? Thank you.`;$('teams-text').value=text;show('teams-box',true);setStatus('copy-msg',t('messagePrepared'));$('teams-box').scrollIntoView({behavior:'smooth',block:'start'})}
function hydrateTeacher(){if(!session||session.role!=='teacher')return;teacherDraft=deep(db.teachers.find(x=>x.id===session.id));if(!teacherDraft)return;teacherDraft.topicIds=teacherDraft.topicIds||[];teacherDraft.careerIds=teacherDraft.careerIds||[];teacherDraft.purposes=teacherDraft.purposes||[];teacherDraft.academic=teacherDraft.academic||[];teacherDraft.support=teacherDraft.support||[]}
function renderTeacher(){if(!teacherDraft)hydrateTeacher();if(!teacherDraft)return;$('teacher-name').value=teacherDraft.name;$('teacher-name-en').value=teacherDraft.nameEn||'';$('teacher-about').value=teacherDraft.intro||'';$('teacher-public').value=teacherDraft.publicNote||'';$('teacher-free-topics').value=teacherDraft.freeTopics||'';$('teacher-free-careers').value=teacherDraft.freeCareers||'';const purpose=$('teacher-purpose-list');purpose.replaceChildren();for(const p of PURPOSES){const l=node('label','check'),c=node('input');c.type='checkbox';c.checked=teacherDraft.purposes.includes(p[0]);c.onchange=()=>{const i=teacherDraft.purposes.indexOf(p[0]);if(c.checked&&i<0)teacherDraft.purposes.push(p[0]);if(!c.checked&&i>=0)teacherDraft.purposes.splice(i,1)};l.append(c,node('span','',lang==='ja'?p[1]:p[2]));purpose.append(l)}for(const kind of ['topic','career']){if(kind==='topic')fillCategories($('teacher-category'));else fillCareers($('teacher-career-cat'));renderCheckboxList(kind,'teacher');renderSelectedChips('teacher',kind)}renderHistory();renderTeacherSupport();renderCatalogAdds();if(EDITION==='B'){show('teacher-schedule-card',true);weekOffset=0;renderSchedule($('teacher-schedule'),session.id,true)}else show('teacher-schedule-card',false)}
function commitTeacher(statusId='teacher-save-msg'){
 if(!teacherDraft)return false;
 const name=clean($('teacher-name').value);
 if(!name||!teacherDraft.purposes.length){
  setStatus(statusId,t('requiredIdentity')+' / '+t('purposeRequired'),true);
  return false;
 }
 Object.assign(teacherDraft,{
  name,nameEn:clean($('teacher-name-en').value),intro:clean($('teacher-about').value),
  publicNote:clean($('teacher-public').value),freeTopics:$('teacher-free-topics').value.slice(0,400),
  freeCareers:$('teacher-free-careers').value.slice(0,400)
 });
 const saved=updateDb(data=>{
  const idx=data.teachers.findIndex(x=>x.id===session.id);
  if(idx<0)return false;
  const profile=deep(teacherDraft);
  profile.topicIds=validTopicIds(profile.topicIds,data);
  profile.practiceTopicIds=(profile.practiceTopicIds||[]).filter(id=>profile.topicIds.includes(id));
  profile.experiencedCareerIds=(profile.experiencedCareerIds||[]).filter(id=>profile.careerIds.includes(id));
  data.teachers[idx]=profile;
 });
 return showSaveResult(statusId,saved);
}
function updateTeacherList(field,statusId,change,render){
 const previous=teacherDraft[field].slice();
 change(teacherDraft[field]);
 if(!commitTeacher(statusId)){
  teacherDraft[field]=previous;
  return false;
 }
 render();
 return true;
}
const teacherEntryForms={
 history:{list:'academic',host:'history-list',fields:['university','major','type','note'],primary:'university',
  selects:{type:[STUDY_TYPES,'primary']},
  title:entry=>[entry.university,entry.major].join(' / '),
  detail:entry=>[pairLabel(STUDY_TYPES,entry.type),entry.note].filter(Boolean).join(' · ')},
 support:{list:'support',host:'teacher-uni-list',fields:['uni','fac','dep','kind','source','year','wide'],primary:'uni',
  selects:{kind:[SUPPORT_KINDS,'admissions'],source:[SOURCE_TYPES,'guidance']},
  title:entry=>[entry.uni,entry.fac,entry.dep].filter(Boolean).join(' / '),
  detail:entry=>[pairLabel(SUPPORT_KINDS,entry.kind),pairLabel(SOURCE_TYPES,entry.source),
   entry.scope==='university'?t('universityWideReason'):'',entry.year?t('setYear')+' '+entry.year:''].filter(Boolean).join(' · ')}
};
const teacherEntryEdits={};
function readTeacherEntryFields(kind){
 return Object.fromEntries(teacherEntryForms[kind].fields.map(field=>{
  const control=$(kind+'-'+field);
  return [field,field==='wide'?control.checked:control.value];
 }));
}
function writeTeacherEntryFields(kind,values){
 for(const field of teacherEntryForms[kind].fields){
  const control=$(kind+'-'+field);
  if(field==='wide')control.checked=Boolean(values.wide);
  else control.value=values[field]??teacherEntryForms[kind].selects[field]?.[1]??'';
 }
}
function resetTeacherEntryForms(){
 for(const kind of Object.keys(teacherEntryForms)){
  delete teacherEntryEdits[kind];
  writeTeacherEntryFields(kind,{});
  setStatus(kind+'-msg','');
 }
}
function editTeacherEntry(kind,index,entry){
 teacherEntryEdits[kind]={index,previous:readTeacherEntryFields(kind)};
 const {primary}=teacherEntryForms[kind];
 writeTeacherEntryFields(kind,{...entry,wide:entry.scope==='university'});
 setStatus(kind+'-msg','');
 renderTeacherEntries(kind);
 $(kind+'-'+primary).focus();
}
function cancelTeacherEntryEdit(kind){
 writeTeacherEntryFields(kind,teacherEntryEdits[kind].previous);
 delete teacherEntryEdits[kind];
 setStatus(kind+'-msg','');
 renderTeacherEntries(kind);
}
function renderTeacherEntries(kind){
 const form=teacherEntryForms[kind],edit=teacherEntryEdits[kind],host=$(form.host);
 for(const [field,[choices,initial]] of Object.entries(form.selects)){
  const select=$(kind+'-'+field);
  opt(select,choices.map(item=>({value:item[0],label:pairLabel(choices,item[0])})),
   t('selectAtLeast'),edit?select.value:select.value||initial);
 }
 $(kind+'-add').textContent=t(edit?'saveEntryEdit':'addButton');
 show(kind+'-cancel',!!edit);
 host.replaceChildren();
 const entries=teacherDraft[form.list];
 if(!entries.length)host.append(node('p','small',t('emptyList')));
 entries.forEach((entry,index)=>{
  const div=node('div','university-entry');
  div.append(node('strong','',form.title(entry)),node('p','small',form.detail(entry)));
  const row=node('div','row');
  const editButton=addBtn(t('editEntry'),()=>editTeacherEntry(kind,index,entry));
  const removeButton=addBtn(t('remove'),()=>{
   updateTeacherList(form.list,kind+'-msg',items=>items.splice(index,1),()=>renderTeacherEntries(kind));
  },'btn danger sm');
  editButton.disabled=removeButton.disabled=!!edit;
  row.append(editButton,removeButton);
  div.append(row);
  host.append(div);
 });
}
function renderHistory(){renderTeacherEntries('history')}
function renderTeacherSupport(){renderTeacherEntries('support')}

function saveTeacherEntry(kind,entry){
 const edit=teacherEntryEdits[kind],{list}=teacherEntryForms[kind];
 const saved=updateTeacherList(list,kind+'-msg',items=>{
  if(edit)items[edit.index]={...items[edit.index],...entry};
  else items.push(entry);
 },()=>{
  delete teacherEntryEdits[kind];
  const {selects}=teacherEntryForms[kind];
  const current=readTeacherEntryFields(kind);
  const selected=Object.fromEntries(Object.keys(selects).map(field=>[field,current[field]]));
  writeTeacherEntryFields(kind,edit?edit.previous:selected);
  renderTeacherEntries(kind);
 });
 return saved;
}
function addHistory(){
 const fields=readTeacherEntryFields('history');
 const university=clean(fields.university),major=clean(fields.major);
 if(!university||!major){setStatus('history-msg',t('needHistory'),true);return}
 saveTeacherEntry('history',{university,major,type:fields.type||'coursework',note:clean(fields.note)});
}
function addSupport(){
 const fields=readTeacherEntryFields('support');
 const {wide,kind,source}=fields;
 const [uni,fac,dep,year]=[fields.uni,fields.fac,fields.dep,fields.year].map(clean);
 if(wide&&(!uni||fac||dep)){setStatus('support-msg',t('universityWideValidation'),true);return}
 if(!uni&&!fac&&!dep){setStatus('support-msg',t('needSupport'),true);return}
 saveTeacherEntry('support',{uni,fac,dep,kind,source,year,scope:wide?'university':undefined});
}
function renderCatalogAdds(){const kind=$('catalog-kind').value||'topic',oldp=$('catalog-parent').value;opt($('catalog-kind'),[['category','catalogCategory'],['subcategory','catalogSubcategory'],['topic','catalogTopic'],['qualification','catalogQualification']].map(([id,k])=>({value:id,label:t(k)})),t('selectAtLeast'),kind);opt($('catalog-parent'),allCategories().map(c=>({value:c.id,label:catLabel(c.id)})),t('selectAtLeast'),oldp);const p=$('catalog-parent').value,oldsub=$('catalog-sub').value;opt($('catalog-sub'),db.subcategories.filter(s=>s.category===p).map(s=>({value:s.id,label:lang==='ja'?s.ja:s.en||s.ja})),t('selectAtLeast'),oldsub);show('catalog-add-category-box',kind!=='category');show('catalog-add-sub-box',kind==='topic');const host=$('my-additions');host.replaceChildren();for(const x of [...db.categories,...db.subcategories,...db.customItems].filter(x=>x.createdBy===session.id)){const div=node('div','row');div.style.margin='7px 0';div.append(node('span','small',(lang==='ja'?x.ja:x.en||x.ja)+' · '+t(x.kind==='category'?'catalogCategory':x.kind==='subcategory'?'catalogSubcategory':x.kind==='qualification'?'catalogQualification':'catalogTopic')));const requested=db.deletionRequests.some(r=>r.itemId===x.id);const btn=addBtn(t(requested?'requested':'requestDelete'),()=>{const saved=updateDb(data=>{
 const item=[...data.categories,...data.subcategories,...data.customItems].find(item=>item.id===x.id);
 if(item?.createdBy!==session.id||data.deletionRequests.some(r=>r.itemId===x.id))return false;
 data.deletionRequests.push({id:uid(),itemId:x.id,requester:session.id});
});if(saved)renderCatalogAdds();showSaveResult('catalog-msg',saved)});btn.disabled=requested;div.append(btn);host.append(div)}if(!host.children.length)host.append(node('p','small',t('emptyList')))}
function addCatalogItem(){
 const type=$('catalog-kind').value,ja=clean($('catalog-ja').value),en=clean($('catalog-en').value)||ja;
 const category=$('catalog-parent').value,sub=type==='topic'?$('catalog-sub').value:'';
 if(!ja){setStatus('catalog-msg',t('needLabel'),true);return}
 if(type!=='category'&&!category){setStatus('catalog-msg',t('needParent'),true);return}
 const exists=[...allCategories(),...db.subcategories,...allTopics()].some(x=>norm(x.ja)===norm(ja)&&((x.kind||'')===type||type==='category'&&x.id));
 if(exists){setStatus('catalog-msg',t('duplicate'),true);return}
 const base={id:'custom_'+uid(),ja,en,createdBy:session.id,kind:type};
 const saved=updateDb(data=>{
  if(type!=='category'&&category&&!CATEGORIES.some(x=>x[0]===category)&&!data.categories.some(x=>x.id===category))return false;
  if(sub&&!data.subcategories.some(x=>x.id===sub&&x.category===category))return false;
  if(type==='category')data.categories.push(base);
  else if(type==='subcategory')data.subcategories.push({...base,category});
  else data.customItems.push({...base,groups:[category],subcategory:sub});
 });
 if(!showSaveResult('catalog-msg',saved))return;
 $('catalog-ja').value='';
 $('catalog-en').value='';
 renderCatalogAdds();
 fillCategories($('teacher-category'));
 renderCheckboxList('topic','teacher');
}
// This is a guard for the demo's read path. Browser storage itself is device-local.
function getAdminRoster(kind){
 if(session?.role!=='admin'||!['teacher','student'].includes(kind))return null;
 const current=readDb();
 if(kind==='teacher'){
  return current.teachers.map(({id,name,nameEn})=>({
   id,name:lang==='en'&&nameEn?nameEn:name
  }));
 }
 return current.studentIds.map(id=>{
  try{
   const profile=readStudentProfile(id);
   return {id,name:typeof profile?.name==='string'?profile.name:''};
  }catch(e){
   return {id,name:t('adminRosterNameError')};
  }
 });
}

function renderAdminRoster(){
 if(session?.role!=='admin'||!adminRosterKind)return;
 const kind=adminRosterKind;
 $('admin-roster-title').textContent=t(kind==='teacher'?'adminTeacherRoster':'adminStudentRoster');
 const body=$('admin-roster-rows'),count=$('admin-roster-count');
 body.replaceChildren();
 count.textContent='';
 show('admin-roster-table',false);
 setStatus('admin-roster-status','');
 let rows;
 try{rows=getAdminRoster(kind)}catch(e){
  setStatus('admin-roster-status',t('adminRosterError'),true);
  return;
 }
 for(const {id,name} of rows){
  const row=node('tr');
  const displayName=typeof name==='string'?name.trim():'';
  row.append(node('td','',displayName||t('adminRosterUnnamed')),node('td','',id));
  body.append(row);
 }
 count.textContent=t('adminRosterCount').replace('{count}',rows.length);
 show('admin-roster-table',rows.length>0);
 if(!rows.length)setStatus('admin-roster-status',t('adminRosterEmpty'));
}

function openAdminRoster(kind){
 if(session?.role!=='admin'||!['teacher','student'].includes(kind))return;
 adminRosterKind=kind;
 renderAdminRoster();
 view('admin-roster');
 $('admin-roster-title').focus({preventScroll:true});
}

function backToAdmin(){
 if(session?.role!=='admin')return;
 const button=adminRosterKind==='teacher'?'admin-teacher-roster':'admin-student-roster';
 enterMain();
 $(button).focus({preventScroll:true});
}

function renderAdmin(){renderStudentGroup();const host=$('admin-deletions');host.replaceChildren();for(const req of db.deletionRequests){const x=[...db.categories,...db.subcategories,...db.customItems].find(s=>s.id===req.itemId);if(!x)continue;const div=node('div','university-entry');div.append(node('strong','',lang==='ja'?x.ja:x.en||x.ja));div.append(node('p','small',req.requester));div.append(addBtn(t('approve'),()=>resolveDeletion(req.id,true)));div.append(document.createTextNode(' '));div.append(addBtn(t('reject'),()=>resolveDeletion(req.id,false),'btn ghost sm'));host.append(div)}if(!host.children.length)host.append(node('p','small',t('emptyList')));$('admin-counts').textContent=`${t('studentGroup')}: ${db.studentIds.length} / ${t('teacherGroup')}: ${db.teachers.length} / ${t('topicTotal')}: ${allTopics().length} / ${t('catalogCategory')}: ${allCategories().length}`}
function resolveDeletion(requestId,approve){
 let removedTopics=new Set();
 const saved=updateDb(data=>{
  const request=data.deletionRequests.find(r=>r.id===requestId);
  if(!request)return false;
  if(approve)removedTopics=removeCatalogItem(data,request.itemId);
  data.deletionRequests=data.deletionRequests.filter(r=>r.id!==requestId);
 });
 if(!showSaveResult('admin-delete-msg',saved))return;
 if(removedTopics.size&&!cleanSavedStudentTopics(removedTopics)){
  setStatus('admin-delete-msg',lang==='ja'
   ? '分類は削除されました。一部の生徒データは、次回保存時に整理されます。'
   : 'The catalog was updated. Some student profiles will be cleaned up on their next save.',true);
 }
 renderAdmin();
}
function removeCatalogItem(data,id){
 const removedSubcategories=new Set(data.subcategories.filter(x=>x.id===id||x.category===id).map(x=>x.id));
 const removedItems=new Set([id,...removedSubcategories]);
 const removedTopics=new Set();
 data.categories=data.categories.filter(x=>x.id!==id);
 data.subcategories=data.subcategories.filter(x=>!removedSubcategories.has(x.id));
 data.customItems=data.customItems.filter(item=>{
  const groups=item.groups.filter(group=>group!==id);
  const removed=item.id===id||(item.groups.includes(id)&&!groups.length)||
   (item.kind==='topic'&&item.subcategory===id&&removedSubcategories.has(id));
  if(removed){removedTopics.add(item.id);removedItems.add(item.id)}
  else {
   item.groups=groups;
   if(removedSubcategories.has(item.subcategory))item.subcategory='';
  }
  return !removed;
 });
 for(const teacher of data.teachers){
  if(Array.isArray(teacher.topicIds))teacher.topicIds=teacher.topicIds.filter(id=>!removedTopics.has(id));
  if(Array.isArray(teacher.practiceTopicIds))teacher.practiceTopicIds=teacher.practiceTopicIds.filter(id=>!removedTopics.has(id));
 }
 data.deletionRequests=data.deletionRequests.filter(r=>!removedItems.has(r.itemId));
 return removedTopics;
}
function cleanSavedStudentTopics(removedTopics){
 let complete=true;
 // The catalog is authoritative. If a profile write fails, loadStudent still excludes the removed IDs.
 for(const id of db.studentIds){
  try{
   const key=STUDENT_PREFIX+id,profile=JSON.parse(localStorage.getItem(key)||'null');
   if(!Array.isArray(profile?.topicIds))continue;
   const topicIds=profile.topicIds.filter(id=>!removedTopics.has(id));
   if(topicIds.length!==profile.topicIds.length)localStorage.setItem(key,JSON.stringify({...profile,topicIds}));
  }catch(e){complete=false}
 }
 return complete;
}
function renderStudentGroup(){
 const select=$('admin-student-group');
 const group=DEMO_STUDENT_GROUPS.find(item=>item.id===select.value);
 opt(select,DEMO_STUDENT_GROUPS.map(item=>({value:item.id,label:lang==='ja'?item.ja:item.en})),
  t('selectAtLeast'),group?.id||'');
 const ids=group?db.studentGroupIds?.[group.id]:null;
 $('admin-group-preview').textContent=group
  ? t(ids?'groupAccessGranted':'groupAccessPending').replace('{count}',ids?.length??group.count)
  : '';
 $('admin-grant-group').disabled=!group||Boolean(ids);
 $('admin-group-ids').textContent=ids?t('groupAccessIds')+'：'+ids.join(' / '):'';
 show('admin-copy-group',!!ids);
}

async function copyStudentGroupIds(){
 if(session?.role!=='admin')return;
 const group=$('admin-student-group').value,ids=db.studentGroupIds?.[group];
 if(!ids?.length)return;
 let copied=false;
 try{
  await navigator.clipboard.writeText(ids.join('\n'));
  copied=true;
 }catch(e){}
 if(session?.role==='admin'&&$('admin-student-group').value===group){
  setStatus('admin-group-status',t(copied?'copyDone':'copyManual'),!copied);
 }
}

function allocateAccountIds(prefix,existingIds,count){
 const used=new Set(existingIds);
 const ids=[];
 for(let n=1001;ids.length<count;n++){
  const id=prefix+n;
  if(!used.has(id))ids.push(id);
 }
 return ids;
}

function grantStudentGroup(){
 if(session?.role!=='admin')return;
 const group=DEMO_STUDENT_GROUPS.find(item=>item.id===$('admin-student-group').value);
 if(!group)return;
 let alreadyGranted=false;
 const saved=updateDb(data=>{
  data.studentGroupIds??={};
  if(data.studentGroupIds[group.id]){
   alreadyGranted=true;
   return false;
  }
  const ids=allocateAccountIds('S',data.studentIds,group.count);
  data.studentIds.push(...ids);
  data.studentGroupIds[group.id]=ids;
 });
 if(alreadyGranted){
  db=loadDb();
  renderAdmin();
  return;
 }
 if(showSaveResult('admin-group-status',saved))renderAdmin();
}

function createAccount(kind){
 const isTeacher=kind==='teacher',statusId=isTeacher?'admin-teacher-msg':'admin-student-msg';
 const name=isTeacher?clean($('admin-teacher-name').value):'';
 if(isTeacher&&!name){setStatus(statusId,t('needLabel'),true);return}
 let id;
 const saved=updateDb(data=>{
  [id]=isTeacher
   ? allocateAccountIds('T',data.teachers.map(x=>x.id),1)
   : allocateAccountIds('S',data.studentIds,1);
  if(isTeacher)data.teachers.push({id,name,nameEn:'',purposes:['university'],topicIds:[],careerIds:[],freeTopics:'',freeCareers:'',intro:'',introEn:'',publicNote:'',academic:[],support:[]});
  else data.studentIds.push(id);
 });
 if(!showSaveResult(statusId,saved))return;
 if(isTeacher)$('admin-teacher-name').value='';
 setStatus(statusId,t('saved')+' '+id+(isTeacher?' · '+name:''));
 renderAdmin();
}
function setLanguage(v){if(active==='teacher'&&teacherDraft){teacherDraft.name=$('teacher-name').value;teacherDraft.nameEn=$('teacher-name-en').value;teacherDraft.intro=$('teacher-about').value;teacherDraft.publicNote=$('teacher-public').value;teacherDraft.freeTopics=$('teacher-free-topics').value;teacherDraft.freeCareers=$('teacher-free-careers').value}if(active==='student'&&step===1){student.name=$('student-name').value;student.grade=$('student-grade').value;student.klass=$('student-class').value}if(active==='student'&&step===2.5){for(const k of ['uni','fac','dep'])student.uni[k]=$('student-uni-'+k+'-undecided').checked?'':$('student-uni-'+k).value}if(v!==lang){lang=v;try{localStorage.setItem(LKEY,v)}catch(e){}}fillStatic();if(session){renderHome();if(active==='student'){fillStudentIdentity();renderStep()}if(active==='teacher')renderTeacher();if(active==='admin')renderAdmin();if(active==='admin-roster')renderAdminRoster();}else view('login')}
function initialize(){try{lang=localStorage.getItem(LKEY)==='en'?'en':'ja'}catch(e){}fillStatic();$('lang-ja').onclick=()=>setLanguage('ja');$('lang-en').onclick=()=>setLanguage('en');$('do-login').onclick=()=>login($('login-id').value);$('login-id').onkeydown=e=>{if(e.key==='Enter')login($('login-id').value)};document.querySelectorAll('[data-demo]').forEach(b=>b.onclick=()=>{$('login-id').value=b.dataset.demo;$('login-id').focus()});$('logout').onclick=logout;$('home-open').onclick=enterMain;$('nav-home').onclick=()=>{renderHome();view('home')};$('nav-back').onclick=()=>active==='student'?backStudent():active==='admin-roster'?backToAdmin():view('home');$('nav-next').onclick=()=>active==='home'?enterMain():active==='student'?nextStudent():null;$('redo-search').onclick=()=>{step=3;renderStep()};$('teams-copy').onclick=async()=>{try{await navigator.clipboard.writeText($('teams-text').value);setStatus('copy-msg',t('copyDone'))}catch(e){$('teams-text').select();try{if(document.execCommand('copy'))setStatus('copy-msg',t('copyDone'));else setStatus('copy-msg',t('copyManual'),true)}catch(e){setStatus('copy-msg',t('copyManual'),true)}}};for(const who of ['student','teacher']){for(const kind of ['topic','career']){const q=$(who+'-'+kind+'-query'),cat=$(who+'-'+(kind==='topic'?'category':'career-cat'));q.oninput=()=>renderCheckboxList(kind,who);cat.onchange=()=>renderCheckboxList(kind,who)} }for(const key of ['topics','careers'])$('student-free-'+key).oninput=e=>{student['free'+(key[0].toUpperCase()+key.slice(1))]=e.target.value;saveStudent('student-search-status')};$('teacher-save').onclick=()=>commitTeacher();$('history-add').onclick=addHistory;$('support-add').onclick=addSupport;for(const kind of Object.keys(teacherEntryForms))$(kind+'-cancel').onclick=()=>cancelTeacherEntryEdit(kind);$('catalog-kind').onchange=renderCatalogAdds;$('catalog-parent').onchange=renderCatalogAdds;$('catalog-add').onclick=addCatalogItem;$('admin-create-teacher').onclick=()=>createAccount('teacher');$('admin-create-student').onclick=()=>createAccount('student');$('admin-student-group').onchange=()=>{setStatus('admin-group-status','');renderStudentGroup()};$('admin-grant-group').onclick=grantStudentGroup;$('admin-copy-group').onclick=copyStudentGroupIds;
 $('admin-teacher-roster').onclick=()=>openAdminRoster('teacher');
 $('admin-student-roster').onclick=()=>openAdminRoster('student');
 $('admin-roster-back').onclick=backToAdmin;
 window.addEventListener('storage',event=>{
  if(active==='admin-roster'&&event.storageArea===localStorage&&
   (event.key===null||event.key===KEY||event.key.startsWith(STUDENT_PREFIX)))renderAdminRoster();
 });
 try{const sid=sessionStorage.getItem(SKEY);if(sid){const role=db.studentIds.includes(sid)?'student':db.teachers.some(x=>x.id===sid)?'teacher':sid==='A1001'?'admin':null;if(role){session={id:sid,role};renderHome();view('home');return}}}catch(e){}view('login')}
initialize();
