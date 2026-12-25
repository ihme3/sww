const STORE = "classJournalSimulator_v1";
const $ = s => document.querySelector(s);
const uid = () => Math.random().toString(36).slice(2,10);
const today = () => new Date().toISOString().slice(0,10);
const seed = () => ({
  school:"Школа № 17", teacher:"Анна Сергеевна", year:"2026/2027", years:["2025/2026","2026/2027","2027/2028"],
  classes:[
    {id:"c7a",name:"7А",students:["s1","s2","s3","s4","s5"]},
    {id:"c8b",name:"8Б",students:["s6","s7","s8","s9"]},
    {id:"c9a",name:"9А",students:["s10","s11","s12"]}
  ],
  students:[
    ["s1","Александров","Илья","7А"],["s2","Беляева","Мария","7А"],["s3","Васильев","Даниил","7А"],["s4","Громова","София","7А"],["s5","Денисов","Марк","7А"],
    ["s6","Егорова","Алина","8Б"],["s7","Жуков","Артём","8Б"],["s8","Зайцева","Полина","8Б"],["s9","Иванов","Кирилл","8Б"],
    ["s10","Козлова","Дарья","9А"],["s11","Лебедев","Матвей","9А"],["s12","Морозова","Ева","9А"]
  ].map(([id,last,first,cl])=>({id,last,first,className:cl})),
  subjects:["История","Обществознание","Русский язык","Литература"],
  lessons:[
    {id:"l1",classId:"c7a",subject:"История",date:today(),topic:"Древняя Русь: образование государства",homework:"§ 12, вопросы 1–4"},
    {id:"l2",classId:"c8b",subject:"Обществознание",date:today(),topic:"Общество и его сферы",homework:"Заполнить таблицу"},
    {id:"l3",classId:"c9a",subject:"История",date:today(),topic:"Россия в начале XX века",homework:"Повторить даты"}
  ],
  grades:[
    {id:uid(),studentId:"s1",classId:"c7a",subject:"История",date:today(),value:"5",comment:"Ответ у доски"},
    {id:uid(),studentId:"s2",classId:"c7a",subject:"История",date:today(),value:"4",comment:""},
    {id:uid(),studentId:"s3",classId:"c7a",subject:"История",date:today(),value:"3",comment:""},
    {id:uid(),studentId:"s4",classId:"c7a",subject:"История",date:today(),value:"Н",comment:"Отсутствовал"},
    {id:uid(),studentId:"s5",classId:"c7a",subject:"История",date:today(),value:"5",comment:""}
  ],
  remarks:[{id:uid(),studentId:"s3",date:today(),text:"Не подготовил домашнее задание",kind:"Замечание"}],
  schedule:[
    {id:uid(),day:1,time:"08:30",classId:"c7a",subject:"История",room:"204"},
    {id:uid(),day:1,time:"09:25",classId:"c8b",subject:"Обществознание",room:"204"},
    {id:uid(),day:2,time:"10:20",classId:"c9a",subject:"История",room:"204"},
    {id:uid(),day:3,time:"11:15",classId:"c7a",subject:"Русский язык",room:"204"}
  ]
});
let db = load();
let page = "home", selectedClass = db.classes[0]?.id || "", selectedSubject = db.subjects[0], selectedDate = today();
function load(){try{return JSON.parse(localStorage.getItem(STORE))||seed()}catch(e){return seed()}}
function save(){localStorage.setItem(STORE,JSON.stringify(db))}
function esc(v=""){return String(v).replace(/[&<>"']/g,c=>({"&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;","'":"&#39;"}[c]))}
function cls(id){return db.classes.find(x=>x.id===id)}
function student(id){return db.students.find(x=>x.id===id)}
function avg(arr){let n=arr.map(x=>Number(x.value)).filter(x=>x>=2&&x<=5);return n.length?(n.reduce((a,b)=>a+b,0)/n.length).toFixed(2):"—"}
function gradesFor(id){return db.grades.filter(g=>g.studentId===id)}
function notify(t){let el=$("#toast");el.textContent=t;el.classList.add("show");setTimeout(()=>el.classList.remove("show"),2200)}
function openModal(title,html,onSave){$("#modalTitle").textContent=title;$("#modalBody").innerHTML=html;$("#modal").showModal();$("#modalSave").onclick=e=>{e.preventDefault();if(onSave()!==false){$("#modal").close();save();render();}}}
function field(label,name,value="",type="text",extra=""){return `<div class="field"><label>${label}</label><input name="${name}" type="${type}" value="${esc(value)}" ${extra}></div>`}
function selectField(label,name,opts,value){return `<div class="field"><label>${label}</label><select name="${name}">${opts.map(o=>`<option ${o===value?"selected":""}>${esc(o)}</option>`).join("")}</select></div>`}
function nav(p){page=p;document.querySelectorAll(".nav-item").forEach(b=>b.classList.toggle("active",b.dataset.page===p));render()}
$("#mainNav").addEventListener("click",e=>{let b=e.target.closest("[data-page]");if(b)nav(b.dataset.page)});
$("#enterBtn").onclick=()=>{db.teacher=$("#teacherName").value.trim()||"Учитель";save();$("#loginScreen").classList.add("hidden");$("#app").classList.remove("hidden");$("#teacherDisplay").textContent=db.teacher;initTop();render()};
function initTop(){
  $("#yearSelect").innerHTML=db.years.map(y=>`<option ${y===db.year?"selected":""}>${y}</option>`).join("");
  $("#yearSelect").onchange=e=>{db.year=e.target.value;save();render()};
  $("#termSelect").onchange=()=>render();
}
function intro(title,desc,buttons=""){return `<div class="page-intro"><div><h3>${title}</h3><p>${desc}</p></div><div class="actions">${buttons}</div></div>`}
function stat(label,value,note){return `<div class="stat"><div class="stat-label">${label}</div><div class="stat-value">${value}</div><div class="stat-note">${note}</div></div>`}
function render(){
  const titles={home:"Главная",journal:"Электронный журнал",classes:"Классы",students:"Ученики",lessons:"Уроки и ДЗ",schedule:"Расписание",reports:"Отчёты",staffroom:"Учительская",settings:"Настройки"};
  $("#pageTitle").textContent=titles[page];$("#pageCrumb").textContent=titles[page];$("#schoolNameSide").textContent=db.school;
  const fn={home:homePage,journal:journalPage,classes:classesPage,students:studentsPage,lessons:lessonsPage,schedule:schedulePage,reports:reportsPage,staffroom:staffroomPage,settings:settingsPage};
  $("#content").innerHTML=fn[page]();
  wirePage();
}
function homePage(){
 const all= db.grades.length, avgAll=avg(db.grades), remarks=db.remarks.length;
 return `${intro(`Добро пожаловать, ${esc(db.teacher)}`,`Сводка по вашей школе на ${new Date().toLocaleDateString("ru-RU")}.`,`<button class="primary" data-go="journal">Открыть журнал</button>`)}
 <div class="grid">${stat("Классы",db.classes.length,"В вашей школе")}${stat("Ученики",db.students.length,"Вымышленные профили")}${stat("Выставлено отметок",all,"За всё время")}${stat("Средний балл",avgAll,`Замечаний: ${remarks}`)}</div>
 <div class="two-col"><div class="panel"><div class="panel-head"><div><h3>Последние отметки</h3><p>Недавние записи электронного журнала</p></div><button class="small-btn" data-go="journal">Все отметки</button></div>${gradeTable(db.grades.slice(-6).reverse())}</div>
 <div class="panel"><div class="panel-head"><div><h3>Мои классы</h3><p>Быстрый переход к классам</p></div><button class="small-btn" data-go="classes">Управление</button></div>${db.classes.map(c=>`<div class="list-row"><div><b>${esc(c.name)}</b><div class="subtext">${c.students.length} учеников</div></div><span class="pill">${esc(c.name)}</span></div>`).join("")}</div></div>`;
}
function gradeTable(items){if(!items.length)return `<div class="empty">Пока нет записей</div>`;return `<div class="table-wrap"><table><thead><tr><th>Ученик</th><th>Класс</th><th>Предмет</th><th>Дата</th><th>Отметка</th></tr></thead><tbody>${items.map(g=>{let s=student(g.studentId);return `<tr><td class="student-name">${s?esc(s.last+" "+s.first):"Удалён"}</td><td>${esc(cls(g.classId)?.name||"—")}</td><td>${esc(g.subject)}</td><td>${esc(g.date)}</td><td class="grade ${g.value==="2"?"bad":g.value==="5"?"good":""}">${esc(g.value)}</td></tr>`}).join("")}</tbody></table></div>`}
function journalPage(){
 let c=cls(selectedClass)||db.classes[0];if(!c)return `${intro("Журнал","Сначала создайте класс.")}`;
 let kids=db.students.filter(s=>s.className===c.name), dates=[...new Set(db.grades.filter(g=>g.classId===c.id&&g.subject===selectedSubject).map(g=>g.date))].sort().slice(-5);
 if(!dates.includes(selectedDate))dates.push(selectedDate);
 return `${intro("Электронный журнал","Выставляйте оценки, отмечайте отсутствие и добавляйте комментарии.",`<button class="primary" id="addGradeBtn">+ Выставить отметку</button>`)}
 <div class="panel"><div class="toolbar"><select id="jClass">${db.classes.map(x=>`<option value="${x.id}" ${x.id===c.id?"selected":""}>${esc(x.name)}</option>`).join("")}</select><select id="jSubject">${db.subjects.map(x=>`<option ${x===selectedSubject?"selected":""}>${esc(x)}</option>`).join("")}</select><input id="jDate" type="date" value="${selectedDate}"><span class="spacer"></span><button class="small-btn" id="addSubject">+ Предмет</button></div>
 <div class="table-wrap"><table><thead><tr><th>Ученик</th>${dates.map(d=>`<th>${esc(d)}</th>`).join("")}<th>Средний балл</th><th>Действия</th></tr></thead><tbody>${kids.map(s=>`<tr><td class="student-name">${esc(s.last+" "+s.first)}</td>${dates.map(d=>{let g=db.grades.find(x=>x.studentId===s.id&&x.subject===selectedSubject&&x.date===d);return `<td><button class="grade-cell ${g?.value==="2"?"bad":g?.value==="5"?"good":""}" data-grade="${s.id}|${d}">${g?esc(g.value):"—"}</button></td>`}).join("")}<td><b>${avg(gradesFor(s.id))}</b></td><td><button class="small-btn" data-remark="${s.id}">Замечание</button></td></tr>`).join("")}</tbody></table></div></div>
 <div class="panel"><div class="panel-head"><div><h3>Примечание к журналу</h3><p>Н — отсутствие; О — освобождение. Эти обозначения не учитываются в среднем балле.</p></div></div>${gradeTable(db.grades.filter(g=>g.classId===c.id&&g.subject===selectedSubject).slice(-8).reverse())}</div>`;
}
function classesPage(){return `${intro("Классы","Создавайте классы и управляйте составом.",`<button class="primary" id="newClass">+ Добавить класс</button>`)}<div class="student-grid">${db.classes.map(c=>`<div class="student-card"><div class="panel-head"><h3>${esc(c.name)}</h3><button class="danger" data-delclass="${c.id}">Удалить</button></div><p>${c.students.length} учеников в составе</p><div class="student-meta"><span>Классный список</span><button class="small-btn" data-classstudents="${c.id}">Открыть</button></div></div>`).join("")}</div>`}
function studentsPage(){return `${intro("Ученики","Карточки учеников и их текущая успеваемость.",`<button class="primary" id="newStudent">+ Добавить ученика</button>`)}<div class="toolbar"><select id="studentFilter"><option value="">Все классы</option>${db.classes.map(c=>`<option>${esc(c.name)}</option>`).join("")}</select><input id="studentSearch" placeholder="Поиск ученика…"></div><div id="studentCards" class="student-grid">${studentCards(db.students)}</div>`}
function studentCards(list){return list.map(s=>`<div class="student-card"><div class="student-card-head"><div class="student-avatar">${esc(s.first[0]||"?")}</div><div><h4>${esc(s.last)} ${esc(s.first)}</h4><p>${esc(s.className)}</p></div></div><div class="student-meta"><span>Средний балл</span><b>${avg(gradesFor(s.id))}</b></div><div class="actions" style="margin-top:10px"><button class="small-btn" data-editstudent="${s.id}">Изменить</button><button class="small-btn" data-studentremarks="${s.id}">Замечания</button><button class="danger" data-delstudent="${s.id}">Удалить</button></div></div>`).join("")||`<div class="empty">Ученики не найдены</div>`}
function lessonsPage(){return `${intro("Уроки и домашние задания","Фиксируйте темы занятий и задания для каждого класса.",`<button class="primary" id="newLesson">+ Добавить урок</button>`)}<div class="panel"><div class="table-wrap"><table><thead><tr><th>Дата</th><th>Класс</th><th>Предмет</th><th>Тема урока</th><th>Домашнее задание</th><th></th></tr></thead><tbody>${db.lessons.map(l=>`<tr><td>${esc(l.date)}</td><td>${esc(cls(l.classId)?.name||"—")}</td><td>${esc(l.subject)}</td><td>${esc(l.topic)}</td><td class="note-text">${esc(l.homework)}</td><td><button class="small-btn" data-editlesson="${l.id}">Изменить</button> <button class="danger" data-dellesson="${l.id}">×</button></td></tr>`).join("")}</tbody></table></div></div>`}
function schedulePage(){let days=["Понедельник","Вторник","Среда","Четверг","Пятница"];return `${intro("Расписание","Игровое расписание уроков учителя.",`<button class="primary" id="newSchedule">+ Добавить урок</button>`)}<div class="schedule-grid">${days.map((d,i)=>`<div class="day-col"><h4>${d}</h4>${db.schedule.filter(x=>x.day===i+1).sort((a,b)=>a.time.localeCompare(b.time)).map(x=>`<div class="lesson-chip"><b>${esc(x.time)} · ${esc(x.subject)}</b>${esc(cls(x.classId)?.name||"—")}<div class="subtext">Кабинет ${esc(x.room||"—")}</div><button class="danger" data-delschedule="${x.id}" style="margin-top:5px">Убрать</button></div>`).join("")||`<span class="subtext">Нет уроков</span>`}</div>`).join("")}</div>`}
function reportsPage(){let rows=db.classes.map(c=>{let gs=db.grades.filter(g=>g.classId===c.id),a=avg(gs);return {c,gs,a}});return `${intro("Отчёты и успеваемость","Сводная статистика по классам и ученикам.",`<button class="secondary" id="exportBtn">Экспорт данных JSON</button>`)}<div class="grid">${stat("Всего отметок",db.grades.length,"Все предметы")}${stat("Средний балл школы",avg(db.grades),"Оценки от 2 до 5")}${stat("Замечания",db.remarks.length,"Записи в карточках")}${stat("Домашние задания",db.lessons.length,"Занятия в базе")}</div><div class="panel"><div class="panel-head"><h3>Успеваемость по классам</h3></div><table><thead><tr><th>Класс</th><th>Ученики</th><th>Отметок</th><th>Средний балл</th><th>Показатель</th></tr></thead><tbody>${rows.map(r=>`<tr><td><b>${esc(r.c.name)}</b></td><td>${r.c.students.length}</td><td>${r.gs.length}</td><td><b>${r.a}</b></td><td><div class="report-bar"><span style="width:${r.a==="—"?0:Number(r.a)/5*100}%"></span></div></td></tr>`).join("")}</tbody></table></div>`}
function staffroomPage(){return `${intro("Учительская","Игровое пространство для заметок и информации о школе.")}<div class="two-col"><div class="panel"><div class="panel-head"><h3>Объявления</h3><span class="pill">Демо</span></div><div class="list-row"><div><b>Педагогический совет</b><div class="subtext">Плановое собрание · пятница, 15:00</div></div></div><div class="list-row"><div><b>Методическая неделя</b><div class="subtext">Подготовить материалы к открытым урокам</div></div></div><div class="list-row"><div><b>Школьная олимпиада</b><div class="subtext">Приём заявок до конца месяца</div></div></div></div><div class="panel"><div class="panel-head"><h3>Мои заметки</h3><button class="small-btn" id="addNote">+ Записать</button></div><div id="notesArea">${(db.notes||[]).map((n,i)=>`<div class="list-row"><span>${esc(n)}</span><button class="danger" data-delnote="${i}">×</button></div>`).join("")||`<div class="empty">Заметок пока нет</div>`}</div></div></div>`}
function settingsPage(){return `${intro("Настройки симулятора","Управление игровым профилем, школой и локальными данными.")}<div class="two-col"><div class="panel"><h3>Профиль и школа</h3><div class="field"><label>Название школы</label><input id="schoolEdit" value="${esc(db.school)}"></div><div class="field"><label>Имя учителя</label><input id="teacherEdit" value="${esc(db.teacher)}"></div><button class="primary" id="saveSettings">Сохранить</button></div><div class="panel"><h3>Данные симулятора</h3><p class="muted">Сохранение работает локально в браузере. Экспортируйте резервную копию перед сбросом.</p><div class="actions"><button class="secondary" id="exportBtn">Скачать JSON</button><label class="secondary" style="cursor:pointer">Импорт JSON<input id="importFile" type="file" accept=".json,application/json" hidden></label><button class="danger" id="resetBtn">Сбросить демо-данные</button></div><p class="tiny">Это не официальный электронный журнал. Не вводите реальные персональные данные.</p></div></div>`}
function wirePage(){
 document.querySelectorAll("[data-go]").forEach(b=>b.onclick=()=>nav(b.dataset.go));
 const byId=(id,fn)=>{let e=$("#"+id);if(e)e.onclick=fn};
 byId("newClass",()=>openModal("Новый класс",field("Название класса","name","10А"),()=>{let n=$("#modalBody [name=name]").value.trim();if(!n)return false;if(db.classes.some(c=>c.name===n)){notify("Такой класс уже есть");return false}db.classes.push({id:uid(),name:n,students:[]});notify("Класс создан")}));
 document.querySelectorAll("[data-delclass]").forEach(b=>b.onclick=()=>{let c=cls(b.dataset.delclass);if(confirm(`Удалить класс ${c.name}?`)){db.students=db.students.filter(s=>s.className!==c.name);db.classes=db.classes.filter(x=>x.id!==c.id);db.grades=db.grades.filter(g=>g.classId!==c.id);save();render()}});
 document.querySelectorAll("[data-classstudents]").forEach(b=>b.onclick=()=>{nav("students");$("#studentFilter").value=cls(b.dataset.classstudents)?.name||"";filterStudents()});
 byId("newStudent",()=>studentModal());
 document.querySelectorAll("[data-editstudent]").forEach(b=>b.onclick=()=>studentModal(student(b.dataset.editstudent)));
 document.querySelectorAll("[data-delstudent]").forEach(b=>b.onclick=()=>{if(confirm("Удалить ученика и связанные записи?")){let id=b.dataset.delstudent;db.students=db.students.filter(s=>s.id!==id);db.classes.forEach(c=>c.students=c.students.filter(x=>x!==id));db.grades=db.grades.filter(g=>g.studentId!==id);db.remarks=db.remarks.filter(r=>r.studentId!==id);save();render()}});
 document.querySelectorAll("[data-studentremarks],[data-remark]").forEach(b=>b.onclick=()=>remarkModal(b.dataset.studentremarks||b.dataset.remark));
 let sf=$("#studentFilter"), ss=$("#studentSearch");if(sf)sf.onchange=filterStudents;if(ss)ss.oninput=filterStudents;
 byId("newLesson",()=>lessonModal());
 document.querySelectorAll("[data-editlesson]").forEach(b=>b.onclick=()=>lessonModal(db.lessons.find(x=>x.id===b.dataset.editlesson)));
 document.querySelectorAll("[data-dellesson]").forEach(b=>b.onclick=()=>{db.lessons=db.lessons.filter(x=>x.id!==b.dataset.dellesson);save();render()});
 byId("newSchedule",()=>scheduleModal());
 document.querySelectorAll("[data-delschedule]").forEach(b=>b.onclick=()=>{db.schedule=db.schedule.filter(x=>x.id!==b.dataset.delschedule);save();render()});
 byId("jClass",e=>{}); // replaced below with change listeners
 let jc=$("#jClass");if(jc)jc.onchange=e=>{selectedClass=e.target.value;render()};
 let js=$("#jSubject");if(js)js.onchange=e=>{selectedSubject=e.target.value;render()};
 let jd=$("#jDate");if(jd)jd.onchange=e=>{selectedDate=e.target.value;render()};
 document.querySelectorAll("[data-grade]").forEach(b=>b.onclick=()=>{let [sid,date]=b.dataset.grade.split("|");gradeModal(sid,date)});
 byId("addGradeBtn",()=>{let c=cls(selectedClass)||db.classes[0],s=db.students.find(x=>x.className===c?.name);if(s)gradeModal(s.id,selectedDate);else notify("В выбранном классе пока нет учеников")});
 byId("addSubject",()=>openModal("Добавить предмет",field("Название предмета","name"),()=>{let n=$("#modalBody [name=name]").value.trim();if(n&&!db.subjects.includes(n))db.subjects.push(n);selectedSubject=n||selectedSubject}));
 byId("exportBtn",exportData);byId("resetBtn",()=>{if(confirm("Удалить все изменения и восстановить демонстрационную школу?")){db=seed();save();initTop();render();notify("Демо-данные восстановлены")}});
 byId("saveSettings",()=>{db.school=$("#schoolEdit").value.trim()||db.school;db.teacher=$("#teacherEdit").value.trim()||db.teacher;$("#teacherDisplay").textContent=db.teacher;save();render();notify("Настройки сохранены")});
 let imp=$("#importFile");if(imp)imp.onchange=importData;
 byId("addNote",()=>openModal("Новая заметка",`<div class="field"><label>Текст заметки</label><textarea name="note" rows="4"></textarea></div>`,()=>{let n=$("#modalBody [name=note]").value.trim();if(n){db.notes=db.notes||[];db.notes.push(n)}}));
 document.querySelectorAll("[data-delnote]").forEach(b=>b.onclick=()=>{db.notes.splice(Number(b.dataset.delnote),1);save();render()});
}
function filterStudents(){let f=$("#studentFilter")?.value||"",q=($("#studentSearch")?.value||"").toLowerCase();let list=db.students.filter(s=>(!f||s.className===f)&&(`${s.last} ${s.first}`.toLowerCase().includes(q)));let box=$("#studentCards");if(box)box.innerHTML=studentCards(list)}
function studentModal(s){let isEdit=!!s;openModal(isEdit?"Изменить ученика":"Новый ученик",`${field("Фамилия","last",s?.last||"")}${field("Имя","first",s?.first||"")} ${selectField("Класс","className",db.classes.map(c=>c.name),s?.className||db.classes[0]?.name||"")}`,()=>{let last=$("#modalBody [name=last]").value.trim(),first=$("#modalBody [name=first]").value.trim(),className=$("#modalBody [name=className]").value;if(!last||!first)return false;if(isEdit){s.last=last;s.first=first;if(s.className!==className){let old=cls(db.classes.find(c=>c.name===s.className)?.id);if(old)old.students=old.students.filter(x=>x!==s.id);s.className=className}}else{let x={id:uid(),last,first,className};db.students.push(x);let c=db.classes.find(c=>c.name===className);if(c)c.students.push(x.id)}notify("Карточка ученика сохранена")})}
function gradeModal(sid,date){let s=student(sid),old=db.grades.find(g=>g.studentId===sid&&g.subject===selectedSubject&&g.date===date);openModal("Выставить отметку",`<p class="muted">${esc(s?.last+" "+s?.first)} · ${esc(selectedSubject)} · ${esc(date)}</p>${selectField("Отметка","value",["5","4","3","2","Н","О"],old?.value||"5")}${field("Комментарий","comment",old?.comment||"")}`,()=>{let value=$("#modalBody [name=value]").value,comment=$("#modalBody [name=comment]").value;if(old){old.value=value;old.comment=comment}else db.grades.push({id:uid(),studentId:sid,classId:cls(db.classes.find(c=>c.name===s.className)?.id)?.id||selectedClass,subject:selectedSubject,date,value,comment});notify("Запись в журнале сохранена")})}
function remarkModal(sid){let s=student(sid);openModal("Замечание / запись",`${field("Ученик","who",s?.last+" "+s?.first)}${selectField("Тип","kind",["Замечание","Похвала","Информация"],"Замечание")}<div class="field"><label>Текст</label><textarea name="text" rows="3"></textarea></div>`,()=>{let t=$("#modalBody [name=text]").value.trim();if(!t)return false;db.remarks.push({id:uid(),studentId:sid,date:today(),kind:$("#modalBody [name=kind]").value,text:t});notify("Запись добавлена")})}
function lessonModal(l){let opts=db.classes.map(c=>c.name),current=cls(l?.classId)?.name||opts[0];openModal(l?"Изменить урок":"Новый урок",`${selectField("Класс","className",opts,current)}${selectField("Предмет","subject",db.subjects,l?.subject||db.subjects[0])}${field("Дата","date",l?.date||today(),"date")}<div class="field"><label>Тема урока</label><input name="topic" value="${esc(l?.topic||"")}"></div><div class="field"><label>Домашнее задание</label><textarea name="homework" rows="3">${esc(l?.homework||"")}</textarea></div>`,()=>{let data={classId:db.classes.find(c=>c.name===$("#modalBody [name=className]").value)?.id,subject:$("#modalBody [name=subject]").value,date:$("#modalBody [name=date]").value,topic:$("#modalBody [name=topic]").value,homework:$("#modalBody [name=homework]").value};if(l)Object.assign(l,data);else db.lessons.push({id:uid(),...data});notify("Урок сохранён")})}
function scheduleModal(){openModal("Добавить урок в расписание",`${selectField("День недели","day",["1","2","3","4","5"],"1")}${field("Время","time","08:30","time")}${selectField("Класс","className",db.classes.map(c=>c.name),db.classes[0]?.name)}${selectField("Предмет","subject",db.subjects,db.subjects[0])}${field("Кабинет","room","204")}`,()=>{db.schedule.push({id:uid(),day:Number($("#modalBody [name=day]").value),time:$("#modalBody [name=time]").value,classId:db.classes.find(c=>c.name===$("#modalBody [name=className]").value)?.id,subject:$("#modalBody [name=subject]").value,room:$("#modalBody [name=room]").value})})}
function exportData(){let blob=new Blob([JSON.stringify(db,null,2)],{type:"application/json"}),a=document.createElement("a");a.href=URL.createObjectURL(blob);a.download="class-journal-backup.json";a.click();URL.revokeObjectURL(a.href);notify("Резервная копия подготовлена")}
function importData(e){let f=e.target.files[0];if(!f)return;let r=new FileReader();r.onload=()=>{try{let x=JSON.parse(r.result);if(!x.classes||!x.students||!x.grades)throw Error();db=x;save();initTop();render();notify("Данные импортированы")}catch(err){alert("Не удалось прочитать файл. Выберите резервную копию CLASS JOURNAL.")}};r.readAsText(f)}
if(localStorage.getItem(STORE)){let saved=load();$("#teacherName").value=saved.teacher||"Анна Сергеевна"}
