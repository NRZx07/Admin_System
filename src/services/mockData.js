// ─────────────────────────────────────────────────────────────
//  MOCK DATABASE  –  in-memory seed data
//  When you integrate Firebase, DELETE this file entirely.
//  Each service function will query Firestore instead.
// ─────────────────────────────────────────────────────────────

export let members = [
  { id:'m1',  name:'Alex Rivera',    email:'alex@techclub.io',    phone:'9876543210', domain:'Web Development',             role:'Admin',  joinDate:'2023-01-15', isActive:true  },
  { id:'m2',  name:'Sarah Chen',     email:'sarah@techclub.io',   phone:'9876543211', domain:'UI / UX',                     role:'Lead',   joinDate:'2023-02-10', isActive:true  },
  { id:'m3',  name:'James Wilson',   email:'james@techclub.io',   phone:'9876543212', domain:'AI / ML',                     role:'Lead',   joinDate:'2023-03-05', isActive:true  },
  { id:'m4',  name:'Maria Garcia',   email:'maria@techclub.io',   phone:'9876543213', domain:'Cyber Security',              role:'Member', joinDate:'2023-04-20', isActive:true  },
  { id:'m5',  name:'Kevin Taylor',   email:'kevin@techclub.io',   phone:'9876543214', domain:'Cloud Computing',             role:'Member', joinDate:'2023-05-12', isActive:true  },
  { id:'m6',  name:'Priya Sharma',   email:'priya@techclub.io',   phone:'9876543215', domain:'Data Analytics',              role:'Lead',   joinDate:'2023-06-01', isActive:true  },
  { id:'m7',  name:'Tom Harris',     email:'tom@techclub.io',     phone:'9876543216', domain:'Android Development',         role:'Member', joinDate:'2023-07-18', isActive:true  },
  { id:'m8',  name:'Lily Zhang',     email:'lily@techclub.io',    phone:'9876543217', domain:'Java',                        role:'Member', joinDate:'2023-08-09', isActive:true  },
  { id:'m9',  name:'Omar Hassan',    email:'omar@techclub.io',    phone:'9876543218', domain:'Content Writing',             role:'Member', joinDate:'2023-09-14', isActive:true  },
  { id:'m10', name:'Nina Patel',     email:'nina@techclub.io',    phone:'9876543219', domain:'Marketing & PR',              role:'Member', joinDate:'2023-10-22', isActive:false },
  { id:'m11', name:'David Kim',      email:'david@techclub.io',   phone:'9876543220', domain:'Web Development',             role:'Member', joinDate:'2023-11-05', isActive:true  },
  { id:'m12', name:'Aisha Mohammed', email:'aisha@techclub.io',   phone:'9876543221', domain:'Graphic Designing',           role:'Lead',   joinDate:'2023-12-01', isActive:true  },
  { id:'m13', name:'Ravi Kumar',     email:'ravi@techclub.io',    phone:'9876543222', domain:'IoT & Embedded Systems',      role:'Member', joinDate:'2024-01-10', isActive:true  },
  { id:'m14', name:'Emily Stone',    email:'emily@techclub.io',   phone:'9876543223', domain:'Game Development & AR/VR',    role:'Member', joinDate:'2024-02-14', isActive:true  },
]

export let meetings = [
  { id:'mt1', title:'Weekly Web Dev Sync',  domain:'Web Development', date:'2024-10-24', time:'10:00', createdBy:'m1', description:'Weekly sync for web dev team.' },
  { id:'mt2', title:'AI/ML Project Review', domain:'AI / ML',         date:'2024-10-25', time:'14:00', createdBy:'m3', description:'Review progress on image recognition model.' },
  { id:'mt3', title:'UX Design Critique',   domain:'UI / UX',         date:'2024-10-26', time:'11:00', createdBy:'m2', description:'Critique session for current design sprint.' },
  { id:'mt4', title:'Cloud Infra Planning', domain:'Cloud Computing',  date:'2024-10-28', time:'09:00', createdBy:'m1', description:'Plan cloud migration for Q4.' },
  { id:'mt5', title:'Security Audit Brief', domain:'Cyber Security',   date:'2024-10-29', time:'15:00', createdBy:'m4', description:'Brief on upcoming security audit procedures.' },
]

export let attendance = [
  { id:'a1',  memberId:'m1',  meetingId:'mt1', date:'2024-10-24', status:'Present' },
  { id:'a2',  memberId:'m11', meetingId:'mt1', date:'2024-10-24', status:'Present' },
  { id:'a3',  memberId:'m2',  meetingId:'mt1', date:'2024-10-24', status:'Absent'  },
  { id:'a4',  memberId:'m3',  meetingId:'mt2', date:'2024-10-25', status:'Present' },
  { id:'a5',  memberId:'m4',  meetingId:'mt5', date:'2024-10-29', status:'Present' },
  { id:'a6',  memberId:'m5',  meetingId:'mt4', date:'2024-10-28', status:'Present' },
  { id:'a7',  memberId:'m6',  meetingId:'mt2', date:'2024-10-25', status:'Absent'  },
  { id:'a8',  memberId:'m7',  meetingId:'mt1', date:'2024-10-24', status:'Present' },
  { id:'a9',  memberId:'m8',  meetingId:'mt3', date:'2024-10-26', status:'Present' },
  { id:'a10', memberId:'m9',  meetingId:'mt3', date:'2024-10-26', status:'Absent'  },
  { id:'a11', memberId:'m12', meetingId:'mt3', date:'2024-10-26', status:'Present' },
]

export let projects = [
  { id:'p1',  memberId:'m1',  domain:'Web Development',          projectTitle:'E-commerce Platform',       status:'Completed',     submissionDate:'2024-10-01' },
  { id:'p2',  memberId:'m2',  domain:'UI / UX',                  projectTitle:'Mobile Banking Redesign',   status:'In Review',     submissionDate:'2024-10-10' },
  { id:'p3',  memberId:'m3',  domain:'AI / ML',                  projectTitle:'AI Chatbot Optimization',   status:'Submitted',     submissionDate:'2024-10-15' },
  { id:'p4',  memberId:'m4',  domain:'Cyber Security',           projectTitle:'Vulnerability Scanner',     status:'Not Submitted',  submissionDate:'' },
  { id:'p5',  memberId:'m5',  domain:'Cloud Computing',          projectTitle:'CI/CD Pipeline Automation', status:'Submitted',     submissionDate:'2024-10-18' },
  { id:'p6',  memberId:'m6',  domain:'Data Analytics',           projectTitle:'Sales Dashboard',           status:'Completed',     submissionDate:'2024-09-28' },
  { id:'p7',  memberId:'m7',  domain:'Android Development',      projectTitle:'Fitness Tracker App',       status:'In Review',     submissionDate:'2024-10-12' },
  { id:'p8',  memberId:'m8',  domain:'Java',                     projectTitle:'Inventory Management',      status:'Not Submitted',  submissionDate:'' },
  { id:'p9',  memberId:'m11', domain:'Web Development',          projectTitle:'Portfolio Builder',         status:'Submitted',     submissionDate:'2024-10-20' },
  { id:'p10', memberId:'m12', domain:'Graphic Designing',        projectTitle:'Brand Identity Kit',        status:'Completed',     submissionDate:'2024-10-05' },
  { id:'p11', memberId:'m13', domain:'IoT & Embedded Systems',   projectTitle:'Smart Home Controller',     status:'Not Submitted',  submissionDate:'' },
  { id:'p12', memberId:'m14', domain:'Game Development & AR/VR', projectTitle:'AR Navigation App',         status:'In Review',     submissionDate:'2024-10-22' },
]

// Demo login accounts (Firebase Auth handles this in production)
export const loginAccounts = [
  { email:'admin@techclub.io',  password:'admin123',  memberId:'m1', role:'Admin'  },
  { email:'sarah@techclub.io',  password:'lead123',   memberId:'m2', role:'Lead'   },
  { email:'james@techclub.io',  password:'lead123',   memberId:'m3', role:'Lead'   },
  { email:'maria@techclub.io',  password:'member123', memberId:'m4', role:'Member' },
]
