import React, { useState, useEffect, useMemo, useRef } from 'react';
import {
  createUserWithEmailAndPassword,
  signInWithEmailAndPassword,
  signOut,
  onAuthStateChanged,
  sendPasswordResetEmail
} from "firebase/auth";
import { auth, db, storage } from './firebase';

import { ref, uploadBytes, getDownloadURL } from "firebase/storage";

import {
  collection,
  query,
  where,
  getDocs,
  getDoc,
  addDoc,
  updateDoc,
  deleteDoc,
  doc,
  setDoc
} from "firebase/firestore";

// --- ÍCONES (LUCIDE) ---
const IconArrowUpCircle = (props) => ( <svg {...props} xmlns="http://www.w3.org/2000/svg" width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"> <circle cx="12" cy="12" r="10" /><path d="m16 12-4-4-4 4" /><path d="M12 16V8" /> </svg> );
const IconArrowDownCircle = (props) => ( <svg {...props} xmlns="http://www.w3.org/2000/svg" width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"> <circle cx="12" cy="12" r="10" /><path d="m8 12 4 4 4-4" /><path d="M12 8v8" /> </svg> );
const IconScale = (props) => ( <svg {...props} xmlns="http://www.w3.org/2000/svg" width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"> <path d="m16 16 3-8 3 8c-2 1-4 1-6 0" /><path d="m2 16 3-8 3 8c-2 1-4 1-6 0" /><path d="M7 21h10" /><path d="M12 3v18" /><path d="M3 7h2c2 0 5-1 7-2 2 1 5 2 7 2h2" /> </svg> );
const IconPlus = (props) => ( <svg {...props} xmlns="http://www.w3.org/2000/svg" width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"> <path d="M5 12h14"/><path d="M12 5v14"/> </svg> );
const IconUserPlus = (props) => ( <svg {...props} xmlns="http://www.w3.org/2000/svg" width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"> <path d="M16 21v-2a4 4 0 0 0-4-4H6a4 4 0 0 0-4 4v2"/><circle cx="9" cy="7" r="4"/><path d="M19 8v6"/><path d="m22 11-3 3-3-3"/> </svg> );
const IconFolderPlus = (props) => ( <svg {...props} xmlns="http://www.w3.org/2000/svg" width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"> <path d="M4 20h16a2 2 0 0 0 2-2V8a2 2 0 0 0-2-2h-7.93a2 2 0 0 1-1.66-.9l-.82-1.2A2 2 0 0 0 7.93 3H4a2 2 0 0 0-2 2v13c0 1.1.9 2 2 2Z"/><line x1="12" x2="12" y1="10" y2="16"/><line x1="9" x2="15" y1="13" y2="13"/> </svg> );
const IconCreditCard = (props) => ( <svg {...props} xmlns="http://www.w3.org/2000/svg" width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><rect width="20" height="14" x="2" y="5" rx="2"/><line x1="2" x2="22" y1="10" y2="10"/></svg> );
const IconLandmark = (props) => ( <svg {...props} xmlns="http://www.w3.org/2000/svg" width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><line x1="3" x2="21" y1="22" y2="22"/><line x1="6" x2="6" y1="18" y2="11"/><line x1="11" x2="11" y1="18" y2="11"/><line x1="16" x2="16" y1="18" y2="11"/><polygon points="3 22 12 16 21 22 3 22"/><polygon points="2 10 12 3 22 10 2 10"/></svg> );
const IconClipboardList = (props) => ( <svg {...props} xmlns="http://www.w3.org/2000/svg" width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><rect width="8" height="4" x="8" y="2" rx="1" ry="1"/><path d="M16 4h2a2 2 0 0 1 2 2v14a2 2 0 0 1-2 2H6a2 2 0 0 1-2-2V6a2 2 0 0 1 2-2h2"/><path d="M12 11h4"/><path d="M12 16h4"/><path d="M8 11h.01"/><path d="M8 16h.01"/></svg> );
const IconPencil = (props) => ( <svg {...props} xmlns="http://www.w3.org/2000/svg" width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><path d="M17 3a2.85 2.83 0 1 1 4 4L7.5 20.5 2 22l1.5-5.5Z"/><path d="m15 5 4 4"/></svg> );
const IconTrash2 = (props) => ( <svg {...props} xmlns="http://www.w3.org/2000/svg" width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><path d="M3 6h18"/><path d="M19 6v14a2 2 0 0 1-2 2H7a2 2 0 0 1-2-2V6"/><path d="M8 6V4a2 2 0 0 1 2-2h4a2 2 0 0 1 2 2v2"/><line x1="10" x2="10" y1="11" y2="17"/><line x1="14" x2="14" y1="11" y2="17"/></svg> );
const IconPlusCircle = (props) => ( <svg {...props} xmlns="http://www.w3.org/2000/svg" width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><circle cx="12" cy="12" r="10"/><path d="M8 12h8"/><path d="M12 8v8"/></svg> );
const IconUser = (props) => (<svg {...props} xmlns="http://www.w3.org/2000/svg" width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><path d="M19 21v-2a4 4 0 0 0-4-4H9a4 4 0 0 0-4 4v2"/><circle cx="12" cy="7" r="4"/></svg>);
const IconBriefcase = (props) => (<svg {...props} xmlns="http://www.w3.org/2000/svg" width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><rect width="20" height="14" x="2" y="7" rx="2" ry="2"/><path d="M16 21V5a2 2 0 0 0-2-2h-4a2 2 0 0 0-2 2v16"/></svg>);
const IconSettings = (props) => (<svg {...props} xmlns="http://www.w3.org/2000/svg" width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><path d="M12.22 2h-.44a2 2 0 0 0-2 2v.18a2 2 0 0 1-1 1.73l-.43.25a2 2 0 0 1-2 0l-.15-.08a2 2 0 0 0-2.73.73l-.22.38a2 2 0 0 0 .73 2.73l.15.1a2 2 0 0 1 0 2l-.15.08a2 2 0 0 0-.73 2.73l.22.38a2 2 0 0 0 2.73.73l.15-.08a2 2 0 0 1 2 0l.43.25a2 2 0 0 1 1 1.73V20a2 2 0 0 0 2 2h.44a2 2 0 0 0 2-2v-.18a2 2 0 0 1 1-1.73l.43-.25a2 2 0 0 1 2 0l.15.08a2 2 0 0 0 2.73-.73l-.22-.38a2 2 0 0 0-.73-2.73l-.15-.08a2 2 0 0 1 0-2l.15-.08a2 2 0 0 0 .73-2.73l-.22-.38a2 2 0 0 0-2.73-.73l-.15.08a2 2 0 0 1-2 0l-.43-.25a2 2 0 0 1-1-1.73V4a2 2 0 0 0-2-2z"/><circle cx="12" cy="12" r="3"/></svg>);
const IconLogOut = (props) => (<svg {...props} xmlns="http://www.w3.org/2000/svg" width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><path d="M9 21H5a2 2 0 0 1-2-2V5a2 2 0 0 1 2-2h4"/><polyline points="16 17 21 12 16 7"/><line x1="21" x2="9" y1="12" y2="12"/></svg>);
const IconCopy = (props) => (<svg {...props} xmlns="http://www.w3.org/2000/svg" width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><rect width="14" height="14" x="8" y="8" rx="2" ry="2"/><path d="M4 16c-1.1 0-2-.9-2-2V4c0-1.1.9-2 2-2h10c1.1 0 2 .9 2 2"/></svg>);
const IconChevronDown = (props) => (<svg {...props} xmlns="http://www.w3.org/2000/svg" width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><path d="m6 9 6 6 6-6"/></svg>);
const IconInfo = (props) => (<svg {...props} xmlns="http://www.w3.org/2000/svg" width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><circle cx="12" cy="12" r="10"/><path d="M12 16v-4"/><path d="M12 8h.01"/></svg>);
const IconX = (props) => (<svg {...props} xmlns="http://www.w3.org/2000/svg" width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><line x1="18" y1="6" x2="6" y2="18"></line><line x1="6" y1="6" x2="18" y2="18"></line></svg>);
const IconChevronLeft = (props) => (<svg {...props} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><path d="m15 18-6-6 6-6"/></svg>);
const IconChevronRight = (props) => (<svg {...props} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><path d="m9 18 6-6-6-6"/></svg>);
const IconCalendarDays = (props) => (<svg {...props} xmlns="http://www.w3.org/2000/svg" width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><rect width="18" height="18" x="3" y="4" rx="2" ry="2"/><line x1="16" x2="16" y1="2" y2="6"/><line x1="8" x2="8" y1="2" y2="6"/><line x1="3" x2="21" y1="10" y2="10"/><path d="M8 14h.01"/><path d="M12 14h.01"/><path d="M16 14h.01"/><path d="M8 18h.01"/><path d="M12 18h.01"/><path d="M16 18h.01"/></svg>);
const IconRepeat = (props) => (<svg {...props} xmlns="http://www.w3.org/2000/svg" width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><path d="m17 2 4 4-4 4"/><path d="M3 11v-1a4 4 0 0 1 4-4h14"/><path d="m7 22-4-4 4-4"/><path d="M21 13v1a4 4 0 0 1-4 4H3"/></svg>);
const IconMoon = (props) => (<svg {...props} xmlns="http://www.w3.org/2000/svg" width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><path d="M12 3a6 6 0 0 0 9 9 9 9 0 1 1-9-9Z"/></svg>);
const IconSun = (props) => (<svg {...props} xmlns="http://www.w3.org/2000/svg" width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><circle cx="12" cy="12" r="4"/><path d="M12 2v2"/><path d="M12 20v2"/><path d="m4.93 4.93 1.41 1.41"/><path d="m17.66 17.66 1.41 1.41"/><path d="M2 12h2"/><path d="M20 12h2"/><path d="m6.34 17.66-1.41 1.41"/><path d="m19.07 4.93-1.41 1.41"/></svg>);
const IconDownload = (props) => (<svg {...props} xmlns="http://www.w3.org/2000/svg" width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><path d="M21 15v4a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2v-4"/><polyline points="7 10 12 15 17 10"/><line x1="12" x2="12" y1="15" y2="3"/></svg>);
const IconUploadCloud = (props) => ( <svg {...props} xmlns="http://www.w3.org/2000/svg" width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"> <path d="M4 14.899A7 7 0 1 1 15.71 8h1.79a4.5 4.5 0 0 1 2.5 8.242" /> <path d="M12 12v9" /> <path d="m16 16-4-4-4 4" /> </svg> );
const IconArrowLeft = (props) => ( <svg {...props} xmlns="http://www.w3.org/2000/svg" width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"> <path d="m12 19-7-7 7-7" /> <path d="M19 12H5" /> </svg> );


// --- BANCO DE DADOS (SIMULADO) ---
const generateId = () => Math.random().toString(36).substring(2, 9);



// --- FUNÇÕES HELPER ---
const isProjectFinished = (project) => project.status === 'Finalizado';
const formatCurrency = (value) => (value || 0).toLocaleString('pt-BR', { style: 'currency', currency: 'BRL' });
const calculateProjectTotalValue = (project, revenues) => {
    if (project.type === 'Fixo') {
        const projectRevenue = revenues.find(r => r.projectId === project.id);
        const firstInstallment = projectRevenue?.installments?.[0];
        return firstInstallment?.value || 0;
    }
    return revenues
        .filter(r => r.projectId === project.id)
        .flatMap(r => r.installments)
        .reduce((sum, inst) => sum + inst.value, 0);
};


// --- COMPONENTES DE UI ---
const formInputClasses = "w-full p-3 bg-slate-50 border border-slate-200 rounded-lg focus:outline-none focus:ring-2 focus:ring-slate-400 dark:bg-slate-700 dark:border-slate-600 dark:text-slate-200 dark:focus:ring-slate-500";

const Tooltip = ({ text, children }) => (
    <div className="relative group flex items-center">
        {children}
        <div className="absolute bottom-full left-1/2 -translate-x-1/2 mb-2 w-48 p-2 bg-slate-800 text-white text-xs rounded-lg opacity-0 group-hover:opacity-100 transition-opacity pointer-events-none z-10">
            {text}
        </div>
    </div>
);

const ToggleSwitch = ({ label, enabled, onChange }) => (
    <div className="flex items-center space-x-2 cursor-pointer" onClick={() => onChange(!enabled)}>
        <div className={`relative inline-flex h-6 w-11 items-center rounded-full transition-colors ${enabled ? 'bg-[#f71242]' : 'bg-slate-300 dark:bg-slate-600'}`}>
            <span className={`inline-block h-4 w-4 transform rounded-full bg-white transition-transform ${enabled ? 'translate-x-6' : 'translate-x-1'}`} />
        </div>
        <span className="text-sm font-medium text-slate-600 dark:text-slate-300 select-none">{label}</span>
    </div>
);

const Topbar = ({ profiles, selectedProfileId, onProfileChange, isDarkMode, onToggleDarkMode, onGoToSettings, onLogout, userData }) => {
    const [isDropdownOpen, setDropdownOpen] = useState(false);

    return (
        <header className="bg-slate-900 px-4 sm:px-6 py-3 flex items-center justify-between relative">
            {/* Left Section */}
            <div className="flex items-center space-x-2">
                {/* FEATURE: Logo da empresa ou padrão */}
                {userData.useCompanyLogo && userData.companyLogo ? (
                        <img src={userData.companyLogo} alt="Logo da Empresa" className="h-8 w-auto object-contain" />
                ) : (
                        <>
                            <svg xmlns="http://www.w3.org/2000/svg" width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" className="h-7 w-7" style={{color: "#f71242"}}><path d="M21 12V7H5a2 2 0 0 1 0-4h14v4"></path><path d="M3 5v14a2 2 0 0 0 2 2h16v-5"></path><path d="M18 12 a 2 2 0 0 0 -2 2 c 0 1.1 .9 2 2 2 a 2 2 0 0 0 2 -2 c 0 -1.1 -.9 -2 -2 -2 Z"></path></svg>
                            <h1 className="text-xl font-bold text-white hidden sm:block">Gestão Financeira</h1>
                        </>
                )}
            </div>

            {/* Center Section */}
            <div className="absolute left-1/2 -translate-x-1/2 flex items-center bg-slate-800 p-1 rounded-lg">
                {profiles.map(p => (
                    <button key={p.id} onClick={() => onProfileChange(p.id)} className={`flex items-center space-x-2 px-3 py-2 text-sm font-semibold rounded-md transition-colors ${selectedProfileId === p.id ? 'bg-black text-white shadow-sm' : 'text-slate-300 hover:text-white'}`}>
                        {p.id === 'p1' ? <IconUser className="h-4 w-4"/> : <IconBriefcase className="h-4 w-4"/>}
                        <span className="hidden md:inline">{p.name}</span>
                    </button>
                ))}
            </div>

            {/* Right Section */}
            <div className="relative">
                <button onClick={() => setDropdownOpen(!isDropdownOpen)} className="flex items-center space-x-3">
                    <img src={userData.avatar} alt="Avatar do Usuário" className="h-10 w-10 rounded-full" />
                    <div className="text-left hidden lg:block">
                        <div className="text-sm font-semibold text-white">{userData.name}</div>
                        <div className="text-xs text-slate-400">{userData.company}</div>
                    </div>
                    <IconChevronDown className={`h-4 w-4 text-slate-400 transition-transform ${isDropdownOpen && 'rotate-180'}`} />
                </button>
                {isDropdownOpen && (
                    <div className="absolute right-0 mt-2 w-56 bg-white dark:bg-slate-800 rounded-lg shadow-xl py-1 z-40">
                        {/* CHANGE: onGoToSettings agora abre o modal */}
                        <button onClick={onGoToSettings} className="w-full flex items-center px-4 py-2 text-sm text-slate-700 hover:bg-slate-100 dark:text-slate-300 dark:hover:bg-slate-700"><IconSettings className="h-4 w-4 mr-2"/> Configurações</button>
                        <button onClick={onToggleDarkMode} className="w-full flex items-center px-4 py-2 text-sm text-slate-700 hover:bg-slate-100 dark:text-slate-300 dark:hover:bg-slate-700">
                           {isDarkMode ? <IconSun className="h-4 w-4 mr-2"/> : <IconMoon className="h-4 w-4 mr-2"/>} {isDarkMode ? 'Modo Claro' : 'Modo Escuro'}
                        </button>
                        <button onClick={onLogout} className="w-full flex items-center px-4 py-2 text-sm text-slate-700 hover:bg-slate-100 dark:text-slate-300 dark:hover:bg-slate-700"><IconLogOut className="h-4 w-4 mr-2"/> Sair</button>
                    </div>
                )}
            </div>
        </header>
    );
};

const SubNav = ({ isBusinessProfile, activePersonalTab, onTabChange, activeBusinessTab }) => {
    const navItems = isBusinessProfile ? [
        { id: 'dashboard', name: "Dashboard", active: activeBusinessTab === 'dashboard' },
        { id: 'revenues', name: "Receitas", active: activeBusinessTab === 'revenues' },
        { id: 'expenses', name: "Despesas", active: activeBusinessTab === 'expenses' },
        { id: 'projects', name: "Projetos", active: activeBusinessTab === 'projects' },
        { id: 'clients', name: "Clientes", active: activeBusinessTab === 'clients' },
    ] : [
        { id: 'monthlyBalance', name: "Dashboard", active: activePersonalTab === 'monthlyBalance' },
        { id: 'costOfLife', name: "Planos", active: activePersonalTab === 'costOfLife' },
    ];

    return (
        <div className="bg-white dark:bg-slate-800/50 shadow-sm">
            <nav className="px-4 sm:px-6">
                <div className="flex items-center justify-center space-x-2 sm:space-x-4 overflow-x-auto -mb-px">
                    {navItems.map(item => (
                        <button key={item.id} onClick={() => onTabChange(item.id)} className={`py-3 px-2 sm:px-3 text-sm font-semibold transition-colors border-b-2 whitespace-nowrap ${item.active ? 'border-[#f71242] text-[#f71242]' : 'text-slate-500 border-transparent hover:text-slate-700 dark:text-slate-400 dark:hover:text-slate-200'}`}>
                            {item.name}
                        </button>
                    ))}
                </div>
            </nav>
        </div>
    );
};

// --- COMPONENTES DA VIEW EMPRESA ---
const BusinessDashboard = ({ transactions, clients, projects, revenues, onEditProject, onDateChange, currentDate }) => {
    const [isDatePickerOpen, setDatePickerOpen] = useState(false);

    const handleDateChange = (increment) => {
        if (increment === 0) {
            onDateChange(new Date());
            return;
        }
        const newDate = new Date(currentDate.getFullYear(), currentDate.getMonth() + increment, 1);
        onDateChange(newDate);
    };
   
    const monthlyDashboardItems = useMemo(() => {
        const items = [];
        const currentYear = currentDate.getFullYear();
        const currentMonth = currentDate.getMonth();

        // Add paid expenses for the current month
        transactions.forEach(t => {
            if (t.status === 'PAID' && t.date) {
                const transactionDate = new Date(t.date + 'T00:00:00Z');
                if (transactionDate.getUTCFullYear() === currentYear && transactionDate.getUTCMonth() === currentMonth) {
                    items.push({ ...t, date: transactionDate });
                }
            }
        });

        // Add paid revenue installments for the current month
        revenues.forEach(revenue => {
            const project = projects.find(p => p.id === revenue.projectId);
            if (project) {
                revenue.installments.forEach(inst => {
                    if (inst.status === 'PAID') {
                        const dueDate = new Date(inst.dueDate + 'T00:00:00Z');
                        if (dueDate.getUTCFullYear() === currentYear && dueDate.getUTCMonth() === currentMonth) {
                            items.push({
                                id: inst.id,
                                type: 'INCOME',
                                description: `${revenue.description} (${project.name})`,
                                amount: inst.value,
                                date: dueDate,
                            });
                        }
                    }
                });
            }
        });
       
        return items;
    }, [transactions, projects, revenues, currentDate]);

    const monthlySummaryItems = useMemo(() => {
        const income = monthlyDashboardItems.filter(i => i.type === 'INCOME').reduce((sum, i) => sum + i.amount, 0);
        const expense = monthlyDashboardItems.filter(i => i.type === 'EXPENSE').reduce((sum, i) => sum + i.amount, 0);
        return { totalIncome: income, totalExpense: expense, balance: income - expense };
    }, [monthlyDashboardItems]);

    const monthlyProjects = useMemo(() => {
        const projectIdsInMonth = new Set();
        revenues.forEach(r => {
            if (r.installments.some(i => {
                const d = new Date(i.dueDate + 'T00:00:00Z');
                return d.getUTCFullYear() === currentDate.getFullYear() && d.getUTCMonth() === currentDate.getMonth();
            })) { projectIdsInMonth.add(r.projectId); }
        });
        return projects.filter(p => projectIdsInMonth.has(p.id));
    }, [projects, revenues, currentDate]);

    const monthStr = currentDate.toLocaleString('pt-BR', { month: 'long' });
    const yearStr = currentDate.getFullYear();
    const displayDate = `${monthStr.charAt(0).toUpperCase() + monthStr.slice(1)} - ${yearStr}`;

    return (
        <div className="space-y-6">
            <div className="flex flex-col md:flex-row items-center justify-between gap-4">
                <h2 className="text-2xl sm:text-3xl font-bold text-slate-800 dark:text-slate-200">Dashboard da Empresa</h2>
                <div className="flex items-center space-x-2">
                    <button onClick={() => handleDateChange(-1)} className="p-2 rounded-lg hover:bg-slate-100 dark:hover:bg-slate-700 transition text-slate-500 dark:text-slate-400 hover:text-slate-800 dark:hover:text-slate-200"><IconChevronLeft className="h-6 w-6" /></button>
                       <button onClick={() => setDatePickerOpen(true)} className="font-bold text-lg text-slate-700 dark:text-slate-300 w-48 text-center capitalize hover:bg-slate-100 dark:hover:bg-slate-700 rounded-lg py-1 px-2 transition">
                           {displayDate}
                       </button>
                    <button onClick={() => handleDateChange(1)} className="p-2 rounded-lg hover:bg-slate-100 dark:hover:bg-slate-700 transition text-slate-500 dark:text-slate-400 hover:text-slate-800 dark:hover:text-slate-200"><IconChevronRight className="h-6 w-6" /></button>
                    <button onClick={() => handleDateChange(0)} className="p-2 rounded-lg hover:bg-slate-100 dark:hover:bg-slate-700 transition text-slate-500 dark:text-slate-400 hover:text-slate-800 dark:hover:text-slate-200" title="Voltar para o mês atual">
                        <IconCalendarDays className="h-6 w-6" />
                    </button>
                </div>
            </div>
            <BusinessSummarySection summary={monthlySummaryItems} />
            <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
                <ProjectList projects={monthlyProjects} clients={clients} revenues={revenues} onEditProject={onEditProject} />
                <TransactionList transactions={monthlyDashboardItems} />
            </div>
             <DatePickerModal
                  isOpen={isDatePickerOpen}
                  onClose={() => setDatePickerOpen(false)}
                  currentDate={currentDate}
                  onDateChange={onDateChange}
             />
        </div>
    );
};

const MonthlyRevenuesSection = ({ month, year, installments, onEditInstallment, onDeleteInstallment, onAddRevenue, onAddFixedInstallments, onToggleStatus }) => {
    const getPaymentStatusBadge = (status, isOverdue) => {
        if (status === 'PAID') {
            return <span className="text-xs font-semibold bg-green-100 text-green-700 px-2 py-1 rounded-full cursor-pointer dark:bg-green-900/50 dark:text-green-300">Pago</span>;
        }
        if (isOverdue) {
             return <span className="text-xs font-semibold bg-red-100 text-red-700 px-2 py-1 rounded-full cursor-pointer dark:bg-red-900/50 dark:text-red-300">Atrasado</span>;
        }
        return <span className="text-xs font-semibold bg-yellow-100 text-yellow-700 px-2 py-1 rounded-full cursor-pointer dark:bg-yellow-900/50 dark:text-yellow-300">Pendente</span>;
    };
   
    const getNfStatusBadge = (status) => {
        if (status === 'Emitida') {
            return <span className="text-xs font-semibold bg-blue-100 text-blue-700 px-2 py-1 rounded-full cursor-pointer dark:bg-blue-900/50 dark:text-blue-300">Emitida</span>;
        }
        return <span className="text-xs font-semibold bg-gray-100 text-gray-700 px-2 py-1 rounded-full cursor-pointer dark:bg-gray-700 dark:text-gray-300">Pendente</span>;
    };

    const monthName = new Date(year, month).toLocaleString('pt-BR', { month: 'long' });

    return (
        <div className="bg-white dark:bg-slate-800 p-4 sm:p-6 rounded-xl shadow-sm">
            <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center mb-4 gap-3">
                <h3 className="text-xl font-bold text-slate-800 dark:text-slate-200 capitalize">{monthName}</h3>
                <div className="flex items-center flex-wrap gap-3">
                    <button onClick={() => onAddFixedInstallments(`${year}-${month}`)} className="flex items-center space-x-2 text-sm font-semibold py-2 px-4 rounded-lg bg-slate-200 text-slate-700 hover:bg-slate-300 transition dark:bg-slate-700 dark:text-slate-300 dark:hover:bg-slate-600">
                        <IconRepeat className="h-4 w-4" />
                        <span>Adicionar Fixos</span>
                    </button>
                    <button onClick={() => onAddRevenue()} className="flex items-center space-x-2 text-sm font-semibold py-2 px-4 rounded-lg text-white bg-green-600 hover:bg-green-700 transition">
                        <IconPlusCircle className="h-5 w-5" />
                        <span>Nova Receita</span>
                    </button>
                </div>
            </div>
            <div className="overflow-x-auto">
                <table className="w-full text-left">
                    <thead className="border-b-2 border-slate-200 dark:border-slate-700">
                        <tr>
                            <th className="px-2 py-2 text-xs font-semibold text-slate-500 dark:text-slate-400 uppercase">Pagamento</th>
                            <th className="px-2 py-2 text-xs font-semibold text-slate-500 dark:text-slate-400 uppercase">Descrição</th>
                            <th className="px-2 py-2 text-xs font-semibold text-slate-500 dark:text-slate-400 uppercase hidden sm:table-cell">Cliente</th>
                            <th className="px-2 py-2 text-xs font-semibold text-slate-500 dark:text-slate-400 uppercase text-right">Valor</th>
                            <th className="px-2 py-2 text-xs font-semibold text-slate-500 dark:text-slate-400 uppercase">NF</th>
                            <th className="px-2 py-2 text-xs font-semibold text-slate-500 dark:text-slate-400 uppercase text-center">Ações</th>
                        </tr>
                    </thead>
                    <tbody>
                        {installments.length > 0 ? installments.map(inst => (
                            <tr key={inst.id} className="border-b border-slate-100 dark:border-slate-700 hover:bg-slate-50 dark:hover:bg-slate-700/50 text-sm">
                                <td className="px-2 py-2" onClick={() => onToggleStatus(inst, 'status')}>{getPaymentStatusBadge(inst.status, inst.isOverdue)}</td>
                                <td className="px-2 py-2 font-medium text-slate-800 dark:text-slate-200">
                                    {inst.revenueDescription}
                                    <span className="text-slate-500 dark:text-slate-400 font-normal ml-2 hidden md:inline">
                                        {inst.projectType === 'Fixo' ? '(fixo)' : `(${inst.installmentNumber}/${inst.totalInstallments})`}
                                    </span>
                                </td>
                                <td className="px-2 py-2 text-slate-600 dark:text-slate-400 hidden sm:table-cell">{inst.clientName}</td>
                                <td className="px-2 py-2 text-right font-bold text-slate-800 dark:text-slate-200">{formatCurrency(inst.value)}</td>
                                <td className="px-2 py-2" onClick={() => onToggleStatus(inst, 'nfStatus')}>{getNfStatusBadge(inst.nfStatus)}</td>
                                <td className="px-2 py-2 text-center">
                                    <div className="flex items-center justify-center space-x-1">
                                        <button onClick={() => onEditInstallment(inst.revenueId)} className="p-1 text-slate-500 dark:text-slate-400 hover:text-yellow-600 dark:hover:text-yellow-400 transition">
                                            <IconPencil className="h-4 w-4" />
                                        </button>
                                        <button onClick={() => onDeleteInstallment(inst)} className="p-1 text-slate-500 dark:text-slate-400 hover:text-red-600 dark:hover:text-red-400 transition">
                                            <IconTrash2 className="h-4 w-4" />
                                        </button>
                                    </div>
                                </td>
                            </tr>
                        )) : (
                            <tr><td colSpan="6" className="text-center p-8 text-slate-500 dark:text-slate-400">Nenhuma receita para este mês.</td></tr>
                        )}
                    </tbody>
                    <tfoot>
                        <tr className="border-t-2 border-slate-200 dark:border-slate-700">
                            <td colSpan="4" className="px-2 py-2 text-right font-bold text-slate-800 dark:text-slate-200">Total do Mês:</td>
                            <td className="px-2 py-2 text-center font-extrabold text-blue-700 dark:text-blue-400 text-lg" colSpan="2">
                                {formatCurrency(installments.reduce((sum, i) => sum + i.value, 0))}
                            </td>
                        </tr>
                    </tfoot>
                </table>
            </div>
        </div>
    );
};


const BusinessRevenues = ({ projects, clients, revenues, onAddRevenue, onEditRevenue, onDeleteInstallment, onAddFixedInstallments, onToggleStatus }) => {
    const [currentYear, setCurrentYear] = useState(new Date().getFullYear());
    const [showFutureMonths, setShowFutureMonths] = useState(false);
    const [showPaidOnly, setShowPaidOnly] = useState(false);

    const handleYearChange = (increment) => {
        setCurrentYear(prevYear => prevYear + increment);
    };

    const allEntriesForYear = useMemo(() => {
        let entries = [];
        const today = new Date();
        today.setUTCHours(0, 0, 0, 0);
        const currentMonthDate = new Date(Date.UTC(today.getUTCFullYear(), today.getUTCMonth(), 1));

        revenues.forEach(revenue => {
            const project = projects.find(p => p.id === revenue.projectId);
            if (!project) return;
           
            const client = clients.find(c => c.id === project.clientId);
            const sortedInstallments = [...revenue.installments].sort((a,b) => new Date(a.dueDate) - new Date(b.dueDate));
            const totalInstallments = sortedInstallments.length;

            sortedInstallments.forEach((inst, index) => {
                const dueDate = new Date(inst.dueDate + 'T00:00:00Z');
               
                const isOverdue = inst.status === 'PENDING' && dueDate < currentMonthDate;

                if (dueDate.getUTCFullYear() === currentYear) {
                    entries.push({
                        ...inst,
                        revenueId: revenue.id,
                        revenueDescription: revenue.description,
                        projectId: project.id,
                        projectName: project.name,
                        projectType: project.type,
                        clientName: client ? client.name : 'N/A',
                        displayMonth: dueDate.getUTCMonth(),
                        isOverdue,
                        installmentNumber: index + 1,
                        totalInstallments,
                    });
                }
            });
        });

        if(showPaidOnly) {
            entries = entries.filter(entry => entry.status === 'PAID');
        }
       
        entries.sort((a, b) => {
            const typeCompare = a.projectType.localeCompare(b.projectType);
            if (typeCompare !== 0) return typeCompare;

            const valueCompare = b.value - a.value;
            if (valueCompare !== 0) return valueCompare;

            return a.revenueDescription.localeCompare(b.revenueDescription);
        });

        return entries;

    }, [projects, clients, revenues, currentYear, showPaidOnly]);
   
    const yearSummary = useMemo(() => {
        const today = new Date();
        let allInstallmentsForYear = revenues
            .flatMap(r => r.installments)
            .filter(i => new Date(i.dueDate + 'T00:00:00Z').getUTCFullYear() === currentYear);
       
        if (showPaidOnly) {
            allInstallmentsForYear = allInstallmentsForYear.filter(i => i.status === 'PAID');
        }

        const isCurrentRealYear = currentYear === today.getFullYear();
        const endMonthForAvg = !showFutureMonths && isCurrentRealYear ? today.getMonth() + 1 : 12;
       
        const installmentsForSummary = !showFutureMonths && isCurrentRealYear
            ? allInstallmentsForYear.filter(i => new Date(i.dueDate + 'T00:00:00Z').getUTCMonth() < endMonthForAvg)
            : allInstallmentsForYear;
       
        const faturamentoTotal = installmentsForSummary.reduce((sum, entry) => sum + (entry.value || 0), 0);
       
        const pagos = installmentsForSummary
            .filter(entry => entry.status === 'PAID')
            .reduce((sum, entry) => sum + (entry.value || 0), 0);
       
        const emAberto = faturamentoTotal - pagos;
       
        const mediaMensal = endMonthForAvg > 0 ? faturamentoTotal / endMonthForAvg : 0;
       
        return { faturamentoTotal, pagos, emAberto, mediaMensal };
    }, [revenues, currentYear, showFutureMonths, showPaidOnly]);


    const today = new Date();
    const endMonth = (currentYear < today.getFullYear()) || (currentYear === today.getFullYear() && showFutureMonths)
        ? 11 // Dezembro
        : today.getMonth(); // Mês atual
    const monthsToDisplay = Array.from({ length: endMonth + 1 }, (_, i) => endMonth - i);

    return (
        <div className="space-y-6">
              <div className="flex flex-col md:flex-row items-center justify-between gap-4">
                      <h2 className="text-2xl sm:text-3xl font-bold text-slate-800 dark:text-slate-200 whitespace-nowrap">Receitas</h2>
                      <div className="flex flex-col sm:flex-row items-center gap-4 bg-white dark:bg-slate-800 p-2 rounded-xl shadow-sm">
                          <ToggleSwitch label="Apenas pagos" enabled={showPaidOnly} onChange={setShowPaidOnly} />
                          <ToggleSwitch label="Ano completo" enabled={showFutureMonths} onChange={setShowFutureMonths} />
                      </div>
                      <div className="flex items-center space-x-2">
                          <button onClick={() => handleYearChange(-1)} className="p-2 rounded-lg hover:bg-slate-100 dark:hover:bg-slate-700 transition text-slate-500 dark:text-slate-400 hover:text-slate-800 dark:hover:text-slate-200"><IconChevronLeft className="h-6 w-6" /></button>
                          <span className="font-bold text-lg text-slate-700 dark:text-slate-300 w-24 text-center">
                              {currentYear}
                          </span>
                          <button onClick={() => handleYearChange(1)} disabled={currentYear >= today.getFullYear()} className="p-2 rounded-lg hover:bg-slate-100 dark:hover:bg-slate-700 transition text-slate-500 dark:text-slate-400 hover:text-slate-800 dark:hover:text-slate-200 disabled:opacity-50"><IconChevronRight className="h-6 w-6" /></button>
                      </div>
              </div>
             
              <div className="bg-white dark:bg-slate-800 p-4 rounded-xl shadow-sm grid grid-cols-2 md:grid-cols-4 gap-4 text-center">
                  <div>
                      <h4 className="text-sm font-semibold text-slate-500 dark:text-slate-400">Faturamento (Período)</h4>
                      <p className="font-bold text-lg sm:text-xl text-blue-700 dark:text-blue-400">{formatCurrency(yearSummary.faturamentoTotal)}</p>
                  </div>
                   <div>
                      <h4 className="text-sm font-semibold text-slate-500 dark:text-slate-400">Total Pago</h4>
                      <p className="font-bold text-lg sm:text-xl text-green-700 dark:text-green-400">{formatCurrency(yearSummary.pagos)}</p>
                  </div>
                   <div>
                      <h4 className="text-sm font-semibold text-slate-500 dark:text-slate-400">Em Aberto</h4>
                      <p className="font-bold text-lg sm:text-xl text-yellow-700 dark:text-yellow-400">{formatCurrency(yearSummary.emAberto)}</p>
                  </div>
                   <div>
                      <h4 className="text-sm font-semibold text-slate-500 dark:text-slate-400">Média Mensal</h4>
                      <p className="font-bold text-lg sm:text-xl text-slate-700 dark:text-slate-300">{formatCurrency(yearSummary.mediaMensal)}</p>
                  </div>
              </div>
            <div className="space-y-6">
                {monthsToDisplay.map(monthIndex => {
                    const entriesForMonth = allEntriesForYear
                        .filter(entry => entry.displayMonth === monthIndex);

                    return (
                        <MonthlyRevenuesSection
                            key={monthIndex}
                            month={monthIndex}
                            year={currentYear}
                            installments={entriesForMonth}
                            onEditInstallment={onEditRevenue}
                            onDeleteInstallment={onDeleteInstallment}
                            onAddRevenue={onAddRevenue}
                            onAddFixedInstallments={onAddFixedInstallments}
                            onToggleStatus={onToggleStatus}
                        />
                    );
                })}
            </div>
        </div>
    );
};

const MonthlyExpensesSection = ({ month, year, expenses, onAddExpense, onAddRecurring, onEditExpense, onDeleteExpense, onToggleStatus }) => {
    const monthName = new Date(year, month).toLocaleString('pt-BR', { month: 'long' });
    const monthKey = `${year}-${month}`;

    const totalExpenses = expenses.reduce((sum, exp) => sum + exp.amount, 0);

    const getExpenseStatusBadge = (status) => {
        if (status === 'PAID') {
            return <span className="text-xs font-semibold bg-green-100 text-green-700 px-2 py-1 rounded-full cursor-pointer dark:bg-green-900/50 dark:text-green-300">Pago</span>;
        }
        return <span className="text-xs font-semibold bg-yellow-100 text-yellow-700 px-2 py-1 rounded-full cursor-pointer dark:bg-yellow-900/50 dark:text-yellow-300">Pendente</span>;
    };

    return (
        <div className="bg-white dark:bg-slate-800 p-4 sm:p-6 rounded-xl shadow-sm">
            <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center mb-4 gap-3">
                <h3 className="text-xl font-bold text-slate-800 dark:text-slate-200 capitalize">{monthName}</h3>
                <div className="flex flex-col sm:flex-row items-stretch sm:items-center gap-3 w-full sm:w-auto">
                    <button onClick={() => onAddRecurring(monthKey)} className="flex items-center justify-center space-x-2 text-sm font-semibold py-2 px-4 rounded-lg bg-slate-200 text-slate-700 hover:bg-slate-300 transition dark:bg-slate-700 dark:text-slate-300 dark:hover:bg-slate-600">
                        <IconRepeat className="h-4 w-4" />
                        <span>Adicionar Recorrentes</span>
                    </button>
                    <button onClick={() => onAddExpense(monthKey)} className="flex items-center justify-center space-x-2 text-sm font-semibold py-2 px-4 rounded-lg text-white hover:opacity-90 transition" style={{backgroundColor: '#f71242'}}>
                        <IconPlusCircle className="h-5 w-5" />
                        <span>Nova Despesa</span>
                    </button>
                </div>
            </div>
            <div className="overflow-x-auto">
                <table className="w-full text-left">
                    <thead className="border-b-2 border-slate-200 dark:border-slate-700">
                        <tr>
                            <th className="px-2 py-2 text-xs font-semibold text-slate-500 dark:text-slate-400 uppercase">Status</th>
                            <th className="px-2 py-2 text-xs font-semibold text-slate-500 dark:text-slate-400 uppercase">Descrição</th>
                            <th className="px-2 py-2 text-xs font-semibold text-slate-500 dark:text-slate-400 uppercase text-right">Valor</th>
                            <th className="px-2 py-2 text-xs font-semibold text-slate-500 dark:text-slate-400 uppercase text-center">Ações</th>
                        </tr>
                    </thead>
                    <tbody>
                        {expenses.length > 0 ? expenses.map(exp => (
                            <tr key={exp.id} className="border-b border-slate-100 dark:border-slate-700 hover:bg-slate-50 dark:hover:bg-slate-700/50 text-sm">
                                <td className="px-2 py-2" onClick={() => onToggleStatus(exp)}>{getExpenseStatusBadge(exp.status)}</td>
                                <td className="px-2 py-2 font-medium text-slate-800 dark:text-slate-200">{exp.description}</td>
                                <td className="px-2 py-2 text-right font-bold text-slate-800 dark:text-slate-200">{formatCurrency(exp.amount)}</td>
                                <td className="px-2 py-2 text-center">
                                    <div className="flex justify-center items-center space-x-2">
                                        <button onClick={() => onEditExpense(exp, monthKey)} className="p-1 text-slate-500 dark:text-slate-400 hover:text-yellow-600 dark:hover:text-yellow-400 transition">
                                            <IconPencil className="h-4 w-4" />
                                        </button>
                                        <button onClick={() => onDeleteExpense(exp)} className="p-1 text-slate-500 dark:text-slate-400 hover:text-red-600 dark:hover:text-red-400 transition">
                                            <IconTrash2 className="h-4 w-4" />
                                        </button>
                                    </div>
                                </td>
                            </tr>
                        )) : (
                            <tr><td colSpan="4" className="text-center p-8 text-slate-500 dark:text-slate-400">Nenhuma despesa para este mês.</td></tr>
                        )}
                    </tbody>
                        <tfoot>
                            <tr className="border-t-2 border-slate-200 dark:border-slate-700">
                                <td colSpan="2" className="px-2 py-2 text-right font-bold text-slate-800 dark:text-slate-200">Total do Mês:</td>
                                <td className="px-2 py-2 text-right font-extrabold text-red-700 dark:text-red-400 text-base" colSpan="2">
                                    {formatCurrency(totalExpenses)}
                                </td>
                            </tr>
                    </tfoot>
                </table>
            </div>
        </div>
    );
};

const BusinessExpenses = ({ transactions, onManageRecurring, onAddRecurringToMonth, onSaveExpense, onDeleteExpense, onToggleExpenseStatus }) => {
    const [currentYear, setCurrentYear] = useState(new Date().getFullYear());
    const [expenseModal, setExpenseModal] = useState({isOpen: false, data: null, monthKey: null});
    const [showFutureMonths, setShowFutureMonths] = useState(false);
    const [showPaidOnly, setShowPaidOnly] = useState(false);

    const handleYearChange = (increment) => {
        setCurrentYear(prevYear => prevYear + increment);
    };

    const openExpenseModal = (expense, monthKey) => setExpenseModal({isOpen: true, data: expense, monthKey});

    const expensesForYear = useMemo(() => {
        let expenses = transactions.filter(t => t.type === 'EXPENSE' && new Date(t.date + 'T00:00:00Z').getUTCFullYear() === currentYear);

        if (showPaidOnly) {
            expenses = expenses.filter(t => t.status === 'PAID');
        }

        const grouped = expenses.reduce((acc, exp) => {
            const month = new Date(exp.date + 'T00:00:00Z').getUTCMonth();
            if (!acc[month]) {
                acc[month] = [];
            }
            acc[month].push(exp);
            return acc;
        }, {});

        for (const month in grouped) {
            grouped[month].sort((a, b) => b.amount - a.amount || a.description.localeCompare(b.description));
        }

        return grouped;
    }, [transactions, currentYear, showPaidOnly]);

    const yearSummary = useMemo(() => {
        const today = new Date();
        let allExpensesForYear = transactions.filter(t => t.type === 'EXPENSE' && new Date(t.date + 'T00:00:00Z').getUTCFullYear() === currentYear);
   
        if (showPaidOnly) {
            allExpensesForYear = allExpensesForYear.filter(i => i.status === 'PAID');
        }

        const isCurrentRealYear = currentYear === today.getFullYear();
        const endMonthForAvg = !showFutureMonths && isCurrentRealYear ? today.getMonth() + 1 : 12;
       
        const expensesForSummary = !showFutureMonths && isCurrentRealYear
            ? allExpensesForYear.filter(i => new Date(i.date + 'T00:00:00Z').getUTCMonth() < endMonthForAvg)
            : allExpensesForYear;
       
        const totalAnual = expensesForSummary.reduce((sum, exp) => sum + exp.amount, 0);
        const totalPago = expensesForSummary.filter(exp => exp.status === 'PAID').reduce((sum, exp) => sum + exp.amount, 0);
        const emAberto = totalAnual - totalPago;
        const mediaMensal = endMonthForAvg > 0 ? totalAnual / endMonthForAvg : 0;
       
        return { totalAnual, totalPago, emAberto, mediaMensal };
    }, [transactions, currentYear, showFutureMonths, showPaidOnly]);
   
    const handleSave = (expenseData) => {
        onSaveExpense(expenseData, expenseModal.monthKey);
        setExpenseModal({isOpen: false, data: null, monthKey: null});
    }

    const today = new Date();
    const endMonth = (currentYear < today.getFullYear()) || (currentYear === today.getFullYear() && showFutureMonths)
        ? 11
        : today.getMonth();
    const monthsToDisplay = Array.from({ length: endMonth + 1 }, (_, i) => endMonth - i);

    return (
        <div className="space-y-6">
            <div className="flex flex-col md:flex-row items-center justify-between gap-4">
                <h2 className="text-2xl sm:text-3xl font-bold text-slate-800 dark:text-slate-200 whitespace-nowrap">Despesas</h2>

                <div className="flex flex-col sm:flex-row items-center gap-4 bg-white dark:bg-slate-800 p-2 rounded-xl shadow-sm">
                    <ToggleSwitch label="Apenas pagos" enabled={showPaidOnly} onChange={setShowPaidOnly} />
                    <ToggleSwitch label="Ano completo" enabled={showFutureMonths} onChange={setShowFutureMonths} />
                </div>
               
                <div className="flex flex-col sm:flex-row items-center gap-4">
                       <div className="flex items-center space-x-2">
                           <button onClick={() => handleYearChange(-1)} className="p-2 rounded-lg hover:bg-slate-100 dark:hover:bg-slate-700 transition text-slate-500 dark:text-slate-400 hover:text-slate-800 dark:hover:text-slate-200"><IconChevronLeft className="h-6 w-6" /></button>
                           <span className="font-bold text-lg text-slate-700 dark:text-slate-300 w-24 text-center">{currentYear}</span>
                           <button onClick={() => handleYearChange(1)} disabled={currentYear >= today.getFullYear()} className="p-2 rounded-lg hover:bg-slate-100 dark:hover:bg-slate-700 transition text-slate-500 dark:text-slate-400 hover:text-slate-800 dark:hover:text-slate-200 disabled:opacity-50"><IconChevronRight className="h-6 w-6" /></button>
                       </div>
                       <button onClick={onManageRecurring} style={{backgroundColor: "#f71242"}} className="flex items-center justify-center space-x-2 text-white font-bold py-2 px-4 rounded-lg hover:opacity-90 transition whitespace-nowrap">
                           <IconSettings className="h-5 w-5"/>
                           <span>Gerenciar Recorrentes</span>
                       </button>
                </div>
            </div>

            <div className="bg-white dark:bg-slate-800 p-4 rounded-xl shadow-sm grid grid-cols-2 md:grid-cols-4 gap-4 text-center">
                <div>
                    <h4 className="text-sm font-semibold text-slate-500 dark:text-slate-400">Total (Período)</h4>
                    <p className="font-bold text-lg sm:text-xl text-red-700 dark:text-red-400">{formatCurrency(yearSummary.totalAnual)}</p>
                </div>
                 <div>
                    <h4 className="text-sm font-semibold text-slate-500 dark:text-slate-400">Total Pago</h4>
                    <p className="font-bold text-lg sm:text-xl text-green-700 dark:text-green-400">{formatCurrency(yearSummary.totalPago)}</p>
                </div>
                 <div>
                    <h4 className="text-sm font-semibold text-slate-500 dark:text-slate-400">Em Aberto</h4>
                    <p className="font-bold text-lg sm:text-xl text-yellow-700 dark:text-yellow-400">{formatCurrency(yearSummary.emAberto)}</p>
                </div>
                 <div>
                    <h4 className="text-sm font-semibold text-slate-500 dark:text-slate-400">Média Mensal</h4>
                    <p className="font-bold text-lg sm:text-xl text-slate-700 dark:text-slate-300">{formatCurrency(yearSummary.mediaMensal)}</p>
                </div>
            </div>
           
            <div className="space-y-6">
                {monthsToDisplay.map(monthIndex => (
                    <MonthlyExpensesSection
                        key={monthIndex}
                        month={monthIndex}
                        year={currentYear}
                        expenses={expensesForYear[monthIndex] || []}
                        onAddExpense={(monthKey) => openExpenseModal(null, monthKey)}
                        onEditExpense={(expense, monthKey) => openExpenseModal(expense, monthKey)}
                        onAddRecurring={onAddRecurringToMonth}
                        onDeleteExpense={onDeleteExpense}
                        onToggleStatus={onToggleExpenseStatus}
                    />
                ))}
            </div>
            <BusinessExpenseModal
                isOpen={expenseModal.isOpen}
                onClose={() => setExpenseModal({isOpen: false, data: null, monthKey: null})}
                onSave={handleSave}
                expenseToEdit={expenseModal.data}
            />
        </div>
    );
};


const ProjectsTable = ({ projects, clients, revenues, onEdit, title, onDelete, onToggleStatus }) => {
    const getProjectStatusBadge = (project) => {
        switch(project.status) {
            case 'Ativo': return <span className="text-xs font-semibold bg-blue-100 text-blue-700 px-2 py-1 rounded-full cursor-pointer dark:bg-blue-900/50 dark:text-blue-300">Ativo</span>;
            case 'Finalizado': return <span className="text-xs font-semibold bg-green-100 text-green-700 px-2 py-1 rounded-full cursor-pointer dark:bg-green-900/50 dark:text-green-300">Finalizado</span>;
            case 'Negociando': return <span className="text-xs font-semibold bg-gray-100 text-gray-700 px-2 py-1 rounded-full cursor-pointer dark:bg-gray-700 dark:text-gray-300">Negociando</span>;
            default: return <span className="text-xs font-semibold bg-yellow-100 text-yellow-700 px-2 py-1 rounded-full cursor-pointer dark:bg-yellow-900/50 dark:text-yellow-300">{project.status}</span>;
        }
    };
   
    return (
        <div>
            <h3 className="text-xl sm:text-2xl font-bold text-slate-700 dark:text-slate-300 mb-4">{title}</h3>
            <div className="bg-white dark:bg-slate-800 p-6 rounded-xl shadow-sm overflow-x-auto">
                <table className="w-full text-left">
                    <thead className="border-b-2 border-slate-200 dark:border-slate-700">
                        <tr>
                            <th className="px-2 py-2 text-xs font-semibold text-slate-500 dark:text-slate-400 uppercase">Status</th>
                            <th className="px-2 py-2 text-xs font-semibold text-slate-500 dark:text-slate-400 uppercase">Projeto</th>
                            <th className="px-2 py-2 text-xs font-semibold text-slate-500 dark:text-slate-400 uppercase hidden sm:table-cell">Cliente</th>
                            <th className="px-2 py-2 text-xs font-semibold text-slate-500 dark:text-slate-400 uppercase">{title === 'Freelas' ? 'Valor Total' : 'Valor Mensal'}</th>
                            <th className="px-2 py-2 text-xs font-semibold text-slate-500 dark:text-slate-400 uppercase text-right">Ações</th>
                        </tr>
                    </thead>
                    <tbody>
                        {projects.length > 0 ? projects.map(project => {
                            const client = clients.find(c => c.id === project.clientId);
                            return (
                                <tr key={project.id} className="border-b border-slate-100 dark:border-slate-700 hover:bg-slate-50 dark:hover:bg-slate-700/50 text-sm">
                                    <td className="px-2 py-2" onClick={() => onToggleStatus(project)}>{getProjectStatusBadge(project)}</td>
                                    <td className="px-2 py-2 font-medium text-slate-800 dark:text-slate-200">{project.name}</td>
                                    <td className="px-2 py-2 text-slate-600 dark:text-slate-400 hidden sm:table-cell">{client ? client.name : 'N/A'}</td>
                                    <td className="px-2 py-2 text-slate-600 dark:text-slate-400">{formatCurrency(calculateProjectTotalValue(project, revenues))}</td>
                                    <td className="px-2 py-2 text-right">
                                        <div className="flex items-center justify-end space-x-1">
                                            <button onClick={() => onEdit(project)} className="p-1 text-slate-500 dark:text-slate-400 hover:text-yellow-600 dark:hover:text-yellow-400 transition">
                                                <IconPencil className="h-4 w-4" />
                                            </button>
                                            <button onClick={() => onDelete(project)} className="p-1 text-slate-500 dark:text-slate-400 hover:text-red-600 dark:hover:text-red-400 transition">
                                                <IconTrash2 className="h-4 w-4" />
                                            </button>
                                        </div>
                                    </td>
                                </tr>
                            );
                        }) : (
                             <tr><td colSpan="5" className="text-center py-4 text-slate-500 dark:text-slate-400">Nenhum projeto encontrado.</td></tr>
                        )}
                    </tbody>
                </table>
            </div>
        </div>
    );
};

const BusinessProjects = ({ projects, clients, revenues, onAdd, onEdit, onDelete, onToggleProjectStatus }) => {
    const [showActiveOnly, setShowActiveOnly] = useState(false);

    const sortedAndFilteredProjects = useMemo(() => {
        let sorted = [...projects];
        if (showActiveOnly) {
            sorted = sorted.filter(p => p.status === 'Ativo');
        }

        const statusOrder = { 'Negociando': 1, 'Ativo': 2, 'Finalizado': 3 };

        sorted.sort((a, b) => {
            const statusA = statusOrder[a.status] || 99;
            const statusB = statusOrder[b.status] || 99;
            if (statusA !== statusB) return statusA - statusB;
           
            const typeCompare = a.type.localeCompare(b.type);
            if (typeCompare !== 0) return typeCompare;
           
            const totalValueA = calculateProjectTotalValue(a, revenues);
            const totalValueB = calculateProjectTotalValue(b, revenues);
            const valueCompare = totalValueB - totalValueA;
            if(valueCompare !== 0) return valueCompare;

            return a.name.localeCompare(b.name);
        });
       
        return sorted;
    }, [projects, showActiveOnly, revenues]);

    const freelas = sortedAndFilteredProjects.filter(p => p.type === 'Freela');
    const fixos = sortedAndFilteredProjects.filter(p => p.type === 'Fixo');
   
    return (
        <div className="space-y-6">
            <div className="flex flex-col md:flex-row justify-between items-center gap-4">
                <h2 className="text-2xl sm:text-3xl font-bold text-slate-800 dark:text-slate-200">Projetos</h2>
                <div className="flex items-center gap-4">
                    <ToggleSwitch label="Mostrar apenas ativos" enabled={showActiveOnly} onChange={setShowActiveOnly} />
                    <button onClick={onAdd} style={{backgroundColor: "#f71242"}} className="flex items-center space-x-2 text-white font-bold py-2 px-4 rounded-lg hover:opacity-90 transition w-full sm:w-auto justify-center">
                        <IconFolderPlus className="h-5 w-5"/>
                        <span>Novo Projeto</span>
                    </button>
                </div>
            </div>

            <div className="space-y-8">
                <ProjectsTable projects={freelas} clients={clients} revenues={revenues} onEdit={onEdit} onDelete={onDelete} title="Freelas" onToggleStatus={onToggleProjectStatus} />
                <ProjectsTable projects={fixos} clients={clients} revenues={revenues} onEdit={onEdit} onDelete={onDelete} title="Projetos Fixos" onToggleStatus={onToggleProjectStatus} />
            </div>
        </div>
    );
};

const BusinessClients = ({ clients, projects, revenues, onAdd, onEdit, onDelete }) => {
   
    const getLastProjectName = (clientId) => {
        const clientProjects = projects.filter(p => p.clientId === clientId);
        if (clientProjects.length === 0) return 'Nenhum';

        let lastDate = new Date(0);
        let lastProjectName = 'Nenhum';

        clientProjects.forEach(p => {
            const projectRevenues = revenues.filter(r => r.projectId === p.id);
            projectRevenues.forEach(r => {
                r.installments.forEach(i => {
                    const dueDate = new Date(i.dueDate + 'T00:00:00Z');
                    if (dueDate > lastDate) {
                        lastDate = dueDate;
                        lastProjectName = p.name;
                    }
                });
            });
        });
        return lastProjectName;
    };
   
    return (
        <div className="space-y-6">
            <div className="flex flex-col sm:flex-row justify-between items-center gap-4">
                <h2 className="text-2xl sm:text-3xl font-bold text-slate-800 dark:text-slate-200">Clientes</h2>
                <button onClick={onAdd} style={{backgroundColor: "#f71242"}} className="flex items-center justify-center space-x-2 text-white font-bold py-2 px-4 rounded-lg hover:opacity-90 transition w-full sm:w-auto">
                    <IconUserPlus className="h-5 w-5"/>
                    <span>Novo Cliente</span>
                </button>
            </div>
            <div className="bg-white dark:bg-slate-800 p-6 rounded-xl shadow-sm overflow-x-auto">
                <table className="w-full text-left">
                    <thead className="border-b-2 border-slate-200 dark:border-slate-700">
                        <tr>
                            <th className="px-2 py-2 text-xs font-semibold text-slate-500 dark:text-slate-400 uppercase">Nome do Cliente</th>
                            <th className="px-2 py-2 text-xs font-semibold text-slate-500 dark:text-slate-400 uppercase hidden sm:table-cell">Projetos Ativos</th>
                            <th className="px-2 py-2 text-xs font-semibold text-slate-500 dark:text-slate-400 uppercase hidden sm:table-cell">Projetos Finalizados</th>
                            <th className="px-2 py-2 text-xs font-semibold text-slate-500 dark:text-slate-400 uppercase hidden md:table-cell">Último Projeto</th>
                            <th className="px-2 py-2 text-xs font-semibold text-slate-500 dark:text-slate-400 uppercase text-right">Ações</th>
                        </tr>
                    </thead>
                    <tbody>
                        {clients.map(client => {
                            const clientProjects = projects.filter(p => p.clientId === client.id);
                            const ongoingProjects = clientProjects.filter(p => !isProjectFinished(p)).length;
                            const finishedProjects = clientProjects.filter(p => isProjectFinished(p)).length;

                            return (
                                <tr key={client.id} className="border-b border-slate-100 dark:border-slate-700 hover:bg-slate-50 dark:hover:bg-slate-700/50 text-sm">
                                    <td className="px-2 py-2 font-medium text-slate-800 dark:text-slate-200">{client.name}</td>
                                    <td className="px-2 py-2 text-slate-600 dark:text-slate-400 hidden sm:table-cell">{ongoingProjects}</td>
                                    <td className="px-2 py-2 text-slate-600 dark:text-slate-400 hidden sm:table-cell">{finishedProjects}</td>
                                    <td className="px-2 py-2 text-slate-600 dark:text-slate-400 hidden md:table-cell">{getLastProjectName(client.id)}</td>
                                    <td className="px-2 py-2 text-right">
                                        <div className="flex items-center justify-end space-x-1">
                                            <button onClick={() => onEdit(client)} className="p-1 text-slate-500 dark:text-slate-400 hover:text-yellow-600 dark:hover:text-yellow-400 transition">
                                                <IconPencil className="h-4 w-4" />
                                            </button>
                                            <button onClick={() => onDelete(client)} className="p-1 text-slate-500 dark:text-slate-400 hover:text-red-600 dark:hover:text-red-400 transition">
                                                <IconTrash2 className="h-4 w-4" />
                                            </button>
                                        </div>
                                    </td>
                                </tr>
                            );
                        })}
                    </tbody>
                </table>
            </div>
        </div>
    );
};

const BusinessSummarySection = ({ summary }) => {
    const { totalIncome, totalExpense, balance } = summary;
   
    const SummaryCard = ({ title, value, icon, colorClass }) => (
        <div className="p-5 rounded-xl shadow-sm bg-white dark:bg-slate-800">
            <div className="flex items-center space-x-4">
                <div className={`p-3 rounded-full ${colorClass.bg} dark:${colorClass.darkBg}`}>
                    {React.cloneElement(icon, { className: `h-6 w-6 ${colorClass.text} dark:${colorClass.darkText}` })}
                </div>
                <div>
                    <h3 className="font-semibold text-slate-500 dark:text-slate-400">{title}</h3>
                    <p className="text-2xl font-bold text-slate-800 dark:text-slate-200">{formatCurrency(value)}</p>
                </div>
            </div>
        </div>
    );
    return (
        <section className="grid grid-cols-1 md:grid-cols-3 gap-6">
            <SummaryCard title="Receitas" value={totalIncome} icon={<IconArrowUpCircle/>} colorClass={{ bg: 'bg-green-100', text: 'text-green-600', darkBg: 'bg-green-900/50', darkText: 'text-green-300' }} />
            <SummaryCard title="Despesas" value={totalExpense} icon={<IconArrowDownCircle/>} colorClass={{ bg: 'bg-red-100', text: 'text-red-600', darkBg: 'bg-red-900/50', darkText: 'text-red-300' }} />
            <SummaryCard title="Balanço" value={balance} icon={<IconScale/>} colorClass={{ bg: 'bg-blue-100', text: 'text-blue-600', darkBg: 'bg-blue-900/50', darkText: 'text-blue-300' }} />
        </section>
    );
};
const TransactionList = ({ transactions }) => (
    <div className="bg-white dark:bg-slate-800 p-6 rounded-xl shadow-sm">
        <h2 className="text-xl font-bold text-slate-800 dark:text-slate-200 mb-4">Últimas Transações</h2>
        <ul className="space-y-2 max-h-96 overflow-y-auto pr-2">
            {transactions.length === 0 ? ( <li className="text-slate-500 dark:text-slate-400 text-center py-4">Nenhuma transação encontrada.</li> ) : (
                transactions.sort((a, b) => new Date(b.date) - new Date(a.date)).map(t => (
                    <li key={t.id} className="flex justify-between items-center p-3 rounded-lg hover:bg-slate-50 dark:hover:bg-slate-700/50 transition-colors">
                        <div className="flex items-center space-x-3">
                            <div className={`h-10 w-10 flex-shrink-0 rounded-full flex items-center justify-center ${t.type === 'INCOME' ? 'bg-green-100 dark:bg-green-900/50' : 'bg-red-100 dark:bg-red-900/50'}`}>
                                {t.type === 'INCOME' ? <IconArrowUpCircle className="h-5 w-5 text-green-600 dark:text-green-300" /> : <IconArrowDownCircle className="h-5 w-5 text-red-600 dark:text-red-300" />}
                            </div>
                            <div>
                                <p className="font-semibold text-slate-800 dark:text-slate-200">{t.description}</p>
                            </div>
                        </div>
                        <span className={`font-bold text-lg ${t.type === 'INCOME' ? 'text-green-600 dark:text-green-400' : 'text-red-600 dark:text-red-400'}`}>
                            {formatCurrency(t.amount)}
                        </span>
                    </li>
                ))
            )}
        </ul>
    </div>
);
const ProjectList = ({ projects, clients, revenues, onEditProject }) => {
    const freelas = projects.filter(p => p.type === 'Freela');
    const fixos = projects.filter(p => p.type === 'Fixo');
   
    const ProjectCard = ({ project }) => {
        const client = clients.find(c => c.id === project.clientId);
       
        const projectRevenues = revenues.filter(r => r.projectId === project.id);
        const totalProjectValue = projectRevenues.flatMap(r => r.installments).reduce((sum, inst) => sum + inst.value, 0);

        return (
            <div className="bg-slate-50 border border-slate-200 rounded-lg p-4 cursor-pointer hover:shadow-md dark:bg-slate-700/50 dark:border-slate-700 dark:hover:bg-slate-700" onClick={() => onEditProject(project)}>
                <div>
                    <h4 className="font-bold text-slate-800 dark:text-slate-200 truncate">{project.name}</h4>
                    <p className="text-sm text-slate-600 dark:text-slate-400">Cliente: {client ? client.name : 'N/A'}</p>
                    <p className="text-sm text-slate-700 dark:text-slate-300 font-semibold">Valor: {formatCurrency(totalProjectValue)}</p>
                </div>
            </div>
        );
    }

    return (
        <div className="bg-white dark:bg-slate-800 p-6 rounded-xl shadow-sm">
            <h2 className="text-xl font-bold text-slate-800 dark:text-slate-200 mb-4">Projetos do Mês</h2>
            <div className="space-y-4 max-h-96 overflow-y-auto pr-2">
                {projects.length === 0 ? ( <p className="text-slate-500 dark:text-slate-400 text-center py-4">Nenhum projeto cadastrado.</p> ) : (
                    <div className="space-y-4">
                        {fixos.length > 0 && (
                            <div>
                                <h3 className="text-sm font-bold text-slate-500 dark:text-slate-400 uppercase mb-2">Fixos</h3>
                                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                                    {fixos.map(p => <ProjectCard key={p.id} project={p} />)}
                                </div>
                            </div>
                        )}
                        {freelas.length > 0 && (
                             <div>
                                <h3 className="text-sm font-bold text-slate-500 dark:text-slate-400 uppercase mb-2 mt-4">Freelas</h3>
                                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                                    {freelas.map(p => <ProjectCard key={p.id} project={p} />)}
                                </div>
                            </div>
                        )}
                    </div>
                )}
            </div>
        </div>
    );
};
const Modal = ({ isOpen, onClose, title, children }) => {
    if (!isOpen) return null;
    return (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/60" onClick={onClose}>
            <div className="bg-white dark:bg-slate-800 rounded-xl shadow-2xl p-6 sm:p-8 w-full max-w-md md:max-w-2xl lg:max-w-4xl relative max-h-[90vh] flex flex-col" onClick={e => e.stopPropagation()}>
                <button onClick={onClose} className="absolute top-4 right-4 text-slate-400 hover:text-slate-600 dark:hover:text-slate-300 transition">
                    <IconX className="h-6 w-6" />
                </button>
                <h2 className="text-2xl font-bold text-slate-800 dark:text-slate-200 mb-6 flex-shrink-0">{title}</h2>
                <div className="overflow-y-auto pr-2 -mr-2">
                    {children}
                </div>
            </div>
        </div>
    );
};
const ClientModal = ({ isOpen, onClose, onSave, clientToEdit, projects, revenues }) => {
    const [name, setName] = useState('');
   
    const clientProjects = useMemo(() => {
        if (!clientToEdit || !projects) return [];
        return projects.filter(p => p.clientId === clientToEdit.id).map(p => {
            const projectRevenues = revenues.filter(r => r.projectId === p.id);
            const allInstallments = projectRevenues.flatMap(r => r.installments);

            let firstPaymentDate = "N/A";
            let lastPaymentDate = "N/A";

            if (allInstallments.length > 0) {
                const sortedInstallments = allInstallments.sort((a, b) => new Date(a.dueDate) - new Date(b.dueDate));
                const firstDate = new Date(sortedInstallments[0].dueDate);
                const lastDate = new Date(sortedInstallments[sortedInstallments.length - 1].dueDate);
   
                const formatDate = (date) => `${String(date.getUTCMonth() + 1).padStart(2, '0')}/${date.getUTCFullYear()}`;
               
                firstPaymentDate = formatDate(firstDate);
                lastPaymentDate = formatDate(lastDate);
            }
           
            const projectValue = p.type === 'Fixo'
                ? (allInstallments[0]?.value || 0)
                : allInstallments.reduce((sum, i) => sum + i.value, 0);
           
            return {
                ...p,
                firstPaymentDate,
                lastPaymentDate,
                projectValue
            };
        });
    }, [clientToEdit, projects, revenues]);

    useEffect(() => {
        if(clientToEdit) {
            setName(clientToEdit.name);
        } else {
            setName('');
        }
    }, [clientToEdit, isOpen]);

    const handleSubmit = (e) => {
        e.preventDefault();
        onSave({ ...clientToEdit, name });
    };

    return (
        <Modal isOpen={isOpen} onClose={onClose} title={clientToEdit ? "Editar Cliente" : "Novo Cliente"}>
            <form onSubmit={handleSubmit}>
                <div>
                    <label htmlFor="client-name" className="block text-xs font-medium text-slate-600 dark:text-slate-400 mb-1">Nome do Cliente</label>
                    <input type="text" id="client-name" placeholder="Nome do Cliente" value={name} onChange={e => setName(e.target.value)} className={formInputClasses} required />
                </div>

                {clientProjects.length > 0 && (
                    <div className="mt-6">
                        <h3 className="text-lg font-semibold text-slate-800 dark:text-slate-200 mb-2">Projetos Associados</h3>
                        <ul className="space-y-2 max-h-40 overflow-y-auto p-2 bg-slate-50 dark:bg-slate-700/50 rounded-lg">
                            {clientProjects.map(p => (
                                <li key={p.id} className="text-slate-700 p-2 rounded-md bg-white dark:bg-slate-800 border border-slate-200 dark:border-slate-700">
                                    <div className="flex justify-between items-center">
                                        <span className="font-semibold dark:text-slate-200">{p.name}</span>
                                        <span className="text-sm font-bold dark:text-slate-300">{formatCurrency(p.projectValue)} {p.type === 'Fixo' && '/mês'}</span>
                                    </div>
                                    <div className="text-xs text-slate-500 dark:text-slate-400 flex justify-between">
                                        <span>Início: {p.firstPaymentDate}</span>
                                        { p.lastPaymentDate !== p.firstPaymentDate && <span>Fim: {p.lastPaymentDate}</span>}
                                    </div>
                                </li>
                            ))}
                        </ul>
                    </div>
                )}

                <div className="flex justify-end space-x-3 mt-6">
                    <button type="button" className="px-6 py-2 bg-slate-200 text-slate-800 rounded-lg hover:bg-slate-300 transition dark:bg-slate-600 dark:text-slate-200 dark:hover:bg-slate-500" onClick={onClose}>Cancelar</button>
                    <button type="submit" style={{backgroundColor: "#f71242"}} className="px-6 py-2 text-white rounded-lg hover:opacity-90 transition">Salvar</button>
                </div>
            </form>
        </Modal>
    );
};

const ProjectModal = ({ isOpen, onClose, onSave, clients, projectToEdit, revenues, onEditRevenue }) => {
    const [formData, setFormData] = useState({ name: '', clientId: '', type: 'Freela', status: 'Ativo' });
    const [newRevenues, setNewRevenues] = useState([]);

    useEffect(() => {
        if (projectToEdit) {
            setFormData({
                id: projectToEdit.id,
                name: projectToEdit.name || '',
                clientId: projectToEdit.clientId || '',
                type: projectToEdit.type || 'Freela',
                status: projectToEdit.status || 'Ativo',
            });
        } else {
            setFormData({ name: '', clientId: '', type: 'Freela', status: 'Ativo' });
        }
        setNewRevenues([]); // Reset new revenues on open
    }, [projectToEdit, isOpen]);

    const projectRevenues = useMemo(() => {
        if (!projectToEdit || !revenues) return [];
        return revenues.filter(r => r.projectId === projectToEdit.id);
    }, [projectToEdit, revenues]);

    const totalValue = useMemo(() => {
        const allRevenueStreams = [...projectRevenues, ...newRevenues];
   
        if (formData.type === 'Fixo') {
             const monthlySum = allRevenueStreams.reduce((sum, rev) => {
                 const value = rev.installments[0]?.value || 0;
                 return sum + parseFloat(value);
                 }, 0);
             return monthlySum;
        }
       
        return allRevenueStreams.flatMap(r => r.installments).reduce((sum, inst) => sum + parseFloat(inst.value || 0), 0);
    }, [projectRevenues, newRevenues, formData.type]);

    const handleChange = (e) => {
        const { name, value } = e.target;
        setFormData(prev => ({ ...prev, [name]: value }));
    };

    const handleSubmit = (e) => {
        e.preventDefault();
        onSave(formData, newRevenues);
    };

    const handleAddRevenue = () => {
        const today = new Date();
        const yyyy = today.getFullYear();
        const mm = String(today.getMonth() + 1).padStart(2, '0');

        setNewRevenues(prev => [...prev, {
            id: `new-rev-${Math.random()}`,
            description: '',
            installments: [{ id: `new-inst-${Math.random()}`, dueDate: `${yyyy}-${mm}`, value: '', status: 'PENDING', nfStatus: 'Pendente' }]
        }]);
    };
   
    const handleNewRevenueChange = (revIndex, field, value) => {
        const updatedRevenues = [...newRevenues];
        updatedRevenues[revIndex][field] = value;
        setNewRevenues(updatedRevenues);
    };

    const handleNewInstallmentChange = (revIndex, instId, field, value) => {
        const updatedRevenues = [...newRevenues];
        const installments = updatedRevenues[revIndex].installments;
        const instIndex = installments.findIndex(i => i.id === instId);
        installments[instIndex][field] = value;
        setNewRevenues(updatedRevenues);
    };

    const handleAddNewInstallment = (revIndex) => {
        const today = new Date();
        const yyyy = today.getFullYear();
        const mm = String(today.getMonth() + 1).padStart(2, '0');
        const updatedRevenues = [...newRevenues];
        updatedRevenues[revIndex].installments.push({ id: `new-inst-${Math.random()}`, dueDate: `${yyyy}-${mm}`, value: '', status: 'PENDING', nfStatus: 'Pendente' });
        setNewRevenues(updatedRevenues);
    };

    const handleRemoveNewInstallment = (revIndex, instId) => {
        const updatedRevenues = [...newRevenues];
        const installments = updatedRevenues[revIndex].installments;
        if (installments.length > 1) {
            updatedRevenues[revIndex].installments = installments.filter(i => i.id !== instId);
            setNewRevenues(updatedRevenues);
        }
    };

    return (
        <Modal isOpen={isOpen} onClose={onClose} title={projectToEdit ? "Editar Projeto" : "Novo Projeto"}>
            <form onSubmit={handleSubmit} className="space-y-4">
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                    <div>
                        <label htmlFor="project-name" className="block text-xs font-medium text-slate-600 dark:text-slate-400 mb-1">Nome do Projeto</label>
                        <input id="project-name" type="text" name="name" value={formData.name} onChange={handleChange} className={formInputClasses} required />
                    </div>
                    <div>
                        <label htmlFor="client-id" className="block text-xs font-medium text-slate-600 dark:text-slate-400 mb-1">Cliente</label>
                        <select id="client-id" name="clientId" value={formData.clientId} onChange={handleChange} className={formInputClasses} required>
                            <option value="">Selecione um Cliente</option>
                            {clients.map(c => <option key={c.id} value={c.id}>{c.name}</option>)}
                        </select>
                    </div>
                </div>
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                    <div>
                        <label htmlFor="project-type" className="block text-xs font-medium text-slate-600 dark:text-slate-400 mb-1">Tipo de Projeto</label>
                        <select id="project-type" name="type" value={formData.type} onChange={handleChange} className={formInputClasses} required>
                            <option value="Freela">Freela</option>
                            <option value="Fixo">Fixo</option>
                        </select>
                    </div>
                    <div>
                        <label htmlFor="project-status" className="block text-xs font-medium text-slate-600 dark:text-slate-400 mb-1">Status do Projeto</label>
                        <select id="project-status" name="status" value={formData.status} onChange={handleChange} className={formInputClasses} required>
                            <option value="Ativo">Ativo</option>
                            <option value="Finalizado">Finalizado</option>
                            <option value="Negociando">Negociando</option>
                        </select>
                    </div>
                </div>

                <div className="space-y-4 p-4 border border-slate-200 dark:border-slate-700 rounded-lg">
                    <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center">
                        <h4 className="font-semibold text-slate-700 dark:text-slate-300">Receitas do Projeto</h4>
                        <span className="font-bold text-slate-800 dark:text-slate-200">
                            {formData.type === 'Fixo' ? 'Valor Mensal' : 'Valor Total'}: {formatCurrency(totalValue)}
                        </span>
                    </div>
                    {projectRevenues.length > 0 && (
                        <ul className="max-h-40 overflow-y-auto pr-2 space-y-2">
                            {projectRevenues.map(r => {
                                const revenueValue = r.installments.reduce((sum, i) => sum + i.value, 0);
                                return (
                                    <li key={r.id} className="flex justify-between items-center text-slate-700 dark:text-slate-300 p-2 rounded-md bg-slate-50 dark:bg-slate-700/50 border border-slate-100 dark:border-slate-700">
                                        <span>{r.description}</span>
                                        <div className="flex items-center space-x-2">
                                            <span className="font-semibold">{formatCurrency(formData.type === 'Fixo' ? r.installments[0]?.value || 0 : revenueValue)}</span>
                                            <button type="button" onClick={() => onEditRevenue(r.id)} className="p-1 text-slate-400 hover:text-yellow-600 dark:hover:text-yellow-400"><IconPencil className="h-4 w-4"/></button>
                                        </div>
                                    </li>
                                );
                            })}
                        </ul>
                    )}
                    {newRevenues.map((rev, revIndex) => (
                         <div key={rev.id} className="space-y-4 p-4 border border-dashed rounded-lg dark:border-slate-600">
                             <label className="block text-xs font-medium text-slate-600 dark:text-slate-400">Descrição da Nova Receita</label>
                             <input type="text" value={rev.description} onChange={(e) => handleNewRevenueChange(revIndex, 'description', e.target.value)} className={formInputClasses} placeholder="Ex: Taxa de manutenção"/>
                             <h4 className="font-semibold text-slate-700 dark:text-slate-300 text-sm">Parcelas</h4>
                             {rev.installments.map((inst, instIndex) => (
                                 <div key={inst.id} className="flex flex-col sm:flex-row items-end gap-2">
                                     <div className="flex-1 w-full">
                                         <label className="block text-xs font-medium text-slate-600 dark:text-slate-400 mb-1">Mês Venc.</label>
                                         <input type="month" value={inst.dueDate} onChange={(e) => handleNewInstallmentChange(revIndex, inst.id, 'dueDate', e.target.value)} className={formInputClasses} />
                                     </div>
                                     <div className="flex-1 w-full">
                                         <label className="block text-xs font-medium text-slate-600 dark:text-slate-400 mb-1">Valor (R$)</label>
                                         <input type="number" step="0.01" value={inst.value} onChange={(e) => handleNewInstallmentChange(revIndex, inst.id, 'value', e.target.value)} className={formInputClasses} />
                                     </div>
                                     <button type="button" onClick={() => handleRemoveNewInstallment(revIndex, inst.id)} className="p-2 text-red-500 hover:bg-red-100 dark:hover:bg-red-900/50 rounded-lg disabled:opacity-50" disabled={rev.installments.length <= 1}>
                                         <IconTrash2 className="h-5 w-5"/>
                                     </button>
                                 </div>
                             ))}
                             <button type="button" onClick={() => handleAddNewInstallment(revIndex)} style={{color: '#f71242'}} className="text-sm font-semibold">Adicionar Parcela</button>
                         </div>
                    ))}
                    <button type="button" onClick={handleAddRevenue} className="w-full flex items-center justify-center space-x-2 font-semibold py-3 mt-2 rounded-lg hover:bg-slate-100 dark:hover:bg-slate-700 transition border-2 border-dashed dark:text-slate-300 dark:border-slate-600">
                       <IconPlus className="h-5 w-5"/>
                       <span>Adicionar uma Receita</span>
                    </button>
                </div>


                <div className="flex justify-end space-x-3 pt-4">
                    <button type="button" className="px-6 py-2 bg-slate-200 text-slate-800 rounded-lg hover:bg-slate-300 dark:bg-slate-600 dark:text-slate-200 dark:hover:bg-slate-500" onClick={onClose}>Cancelar</button>
                    <button type="submit" style={{backgroundColor: "#f71242"}} className="px-6 py-2 text-white rounded-lg hover:opacity-90">{projectToEdit ? "Salvar Alterações" : "Criar Projeto"}</button>
                </div>
            </form>
        </Modal>
    );
};

const RevenueModal = ({ isOpen, onClose, onSave, projects, clients, revenueToEdit }) => {
    const [formData, setFormData] = useState({ description: '', projectId: '', installments: [] });

    const selectedProject = useMemo(() =>
        projects.find(p => p.id === formData.projectId)
    , [formData.projectId, projects]);

    const clientName = useMemo(() => {
        if (!selectedProject) return 'N/A';
        const client = clients.find(c => c.id === selectedProject.clientId);
        return client ? client.name : 'N/A';
    }, [selectedProject, clients]);


    useEffect(() => {
        const today = new Date();
        const yyyy = today.getFullYear();
        const mm = String(today.getMonth() + 1).padStart(2, '0');
        const defaultInstallment = [{ id: `new-${Math.random()}`, dueDate: `${yyyy}-${mm}`, value: '', status: 'PENDING', nfStatus: 'Pendente' }];

        if (revenueToEdit) {
            setFormData({
                id: revenueToEdit.id,
                description: revenueToEdit.description || '',
                projectId: revenueToEdit.projectId || '',
                installments: revenueToEdit.installments && revenueToEdit.installments.length > 0
                    ? revenueToEdit.installments.map(i => ({...i, dueDate: i.dueDate.slice(0, 7) }))
                    : defaultInstallment,
            });
        } else {
            setFormData({
                description: '',
                projectId: '',
                installments: defaultInstallment,
            });
        }
    }, [revenueToEdit, isOpen]);


    const handleChange = (e) => {
        const { name, value } = e.target;
        if (name === 'projectId') {
            const project = projects.find(p => p.id === value);
            // FEATURE: Preenche a descrição com o nome do projeto
            setFormData(prev => ({
                ...prev,
                [name]: value,
                description: project ? project.name : '',
            }));
        } else {
            setFormData(prev => ({ ...prev, [name]: value }));
        }
    };
   
    const handleInstallmentChange = (id, event) => {
        const { name, value } = event.target;

        const updater = (inst) => {
            if (inst.id === id) {
                return { ...inst, [name]: value };
            }
            return inst;
        };

        setFormData(prev => ({
            ...prev,
            installments: prev.installments.map(updater)
        }));
    };

    const handleSubmit = (e) => {
        e.preventDefault();
        onSave(formData);
    };
   
    const sortedInstallments = useMemo(() => {
        return [...formData.installments].sort((a, b) => {
            return new Date(a.dueDate) - new Date(b.dueDate);
        });
    }, [formData.installments]);


    const totalValue = useMemo(() => {
        return formData.installments.reduce((sum, inst) => sum + parseFloat(inst.value || 0), 0);
    }, [formData.installments]);

    const addInstallment = () => {
        const today = new Date();
        const yyyy = today.getFullYear();
        const mm = String(today.getMonth() + 1).padStart(2, '0');
       
        const lastValue = formData.installments.length > 0 ? formData.installments[formData.installments.length - 1].value : '';

        setFormData(prev => ({
            ...prev,
            installments: [...prev.installments, { id: `new-${Math.random()}`, dueDate: `${yyyy}-${mm}`, value: lastValue, status: 'PENDING', nfStatus: 'Pendente' }]
        }));
    };

    const removeInstallment = (id) => {
        if (formData.installments.length <= 1) return; // Keep at least one
        const newInstallments = formData.installments.filter((inst) => inst.id !== id);
        setFormData(prev => ({ ...prev, installments: newInstallments }));
    };

    return (
        <Modal isOpen={isOpen} onClose={onClose} title={revenueToEdit ? "Editar Receita" : "Nova Receita"}>
            <form onSubmit={handleSubmit} className="space-y-4">
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                    <div>
                        <label htmlFor="revenue-description" className="block text-xs font-medium text-slate-600 dark:text-slate-400 mb-1">Descrição da Receita</label>
                        <input id="revenue-description" type="text" name="description" value={formData.description} onChange={handleChange} className={formInputClasses} required />
                    </div>
                     <div>
                        <label htmlFor="project-id" className="block text-xs font-medium text-slate-600 dark:text-slate-400 mb-1">Projeto</label>
                        <select id="project-id" name="projectId" value={formData.projectId} onChange={handleChange} className={formInputClasses} required>
                            <option value="">Selecione um Projeto</option>
                            {projects.map(p => <option key={p.id} value={p.id}>{p.name}</option>)}
                        </select>
                    </div>
                </div>

                {selectedProject && (
                    <div className="grid grid-cols-2 gap-4 text-sm p-3 bg-slate-50 dark:bg-slate-700/50 rounded-lg">
                        <p className="dark:text-slate-300"><span className="font-semibold">Cliente:</span> {clientName}</p>
                        <p className="dark:text-slate-300"><span className="font-semibold">Tipo:</span> {selectedProject.type}</p>
                    </div>
                )}
               
                 <div className="space-y-4 p-4 border border-slate-200 dark:border-slate-700 rounded-lg">
                       <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center">
                           <h4 className="font-semibold text-slate-700 dark:text-slate-300">Parcelas</h4>
                           <span className="font-bold text-slate-800 dark:text-slate-200">Total: {formatCurrency(totalValue)}</span>
                       </div>
                       <div className="max-h-60 overflow-y-auto pr-2 space-y-3">
                           {sortedInstallments.map((inst) => (
                               <div key={inst.id} className="flex flex-col sm:flex-row items-end gap-2">
                                   <div style={{width: '120px'}}>
                                       <label htmlFor={`inst-status-${inst.id}`} className="block text-xs font-medium text-slate-600 dark:text-slate-400 mb-1">Pagamento</label>
                                       <select id={`inst-status-${inst.id}`} name="status" value={inst.status} onChange={(e) => handleInstallmentChange(inst.id, e)} className={formInputClasses} required>
                                           <option value="PENDING">Pendente</option>
                                           <option value="PAID">Pago</option>
                                       </select>
                                   </div>
                                   <div className="flex-1 w-full">
                                       <label htmlFor={`inst-date-${inst.id}`} className="block text-xs font-medium text-slate-600 dark:text-slate-400 mb-1">Mês de Vencimento</label>
                                       <input id={`inst-date-${inst.id}`} type="month" name="dueDate" value={inst.dueDate} onChange={(e) => handleInstallmentChange(inst.id, e)} className={formInputClasses} required />
                                   </div>
                                    <div className="flex-1 w-full">
                                       <label htmlFor={`inst-value-${inst.id}`} className="block text-xs font-medium text-slate-600 dark:text-slate-400 mb-1">Valor (R$)</label>
                                       <input id={`inst-value-${inst.id}`} type="number" name="value" placeholder="Valor" value={inst.value} onChange={(e) => handleInstallmentChange(inst.id, e)} step="0.01" className={formInputClasses} required/>
                                   </div>
                                   <div className="flex flex-col items-center justify-end h-full py-3">
                                       <label htmlFor={`inst-nf-${inst.id}`} className="block text-xs font-medium text-slate-600 dark:text-slate-400 mb-1">NF</label>
                                       <input
                                           id={`inst-nf-${inst.id}`}
                                           type="checkbox"
                                           checked={inst.nfStatus === 'Emitida'}
                                           onChange={(e) => handleInstallmentChange(inst.id, { target: { name: 'nfStatus', value: e.target.checked ? 'Emitida' : 'Pendente' }})}
                                           className="h-5 w-5 rounded border-slate-300 text-[#f71242] focus:ring-[#f71242] dark:bg-slate-600 dark:border-slate-500"
                                       />
                                   </div>
                                   <button type="button" onClick={() => removeInstallment(inst.id)} className="p-2 text-red-500 hover:bg-red-100 dark:hover:bg-red-900/50 rounded-lg disabled:opacity-50" disabled={formData.installments.length <= 1}>
                                       <IconTrash2 className="h-5 w-5"/>
                                   </button>
                               </div>
                           ))}
                       </div>
                       <button type="button" onClick={addInstallment} style={{color: '#f71242'}} className="text-sm font-semibold flex items-center space-x-1 hover:bg-red-50 dark:hover:bg-red-500/10 p-2 rounded-lg transition-colors">
                           <IconPlusCircle className="h-5 w-5" />
                           <span>Adicionar Parcela</span>
                       </button>
                  </div>

                  <div className="flex justify-end space-x-3 pt-4">
                       <button type="button" className="px-6 py-2 bg-slate-200 text-slate-800 rounded-lg hover:bg-slate-300 dark:bg-slate-600 dark:text-slate-200 dark:hover:bg-slate-500" onClick={onClose}>Cancelar</button>
                       <button type="submit" style={{backgroundColor: "#f71242"}} className="px-6 py-2 text-white rounded-lg hover:opacity-90">{revenueToEdit ? "Salvar Alterações" : "Criar Receita"}</button>
                  </div>
            </form>
        </Modal>
    );
};


// --- COMPONENTES DA VIEW PESSOAL ---

const CostOfLivingDashboard = ({ plan, plans, onViewedPlanChange, onManagePlan, onManageExpense }) => {
    const [collapsedRows, setCollapsedRows] = useState({});

    const toggleRow = (rowIndex) => {
        setCollapsedRows(prev => ({ ...prev, [rowIndex]: !prev[rowIndex] }));
    };
   
    const { totals } = useMemo(() => {
        if (!plan) return { totals: {} };
       
        const expenses = plan.expenses;
        const monthly = [ ...expenses.fixedMonthly, ...expenses.monthlySubscriptions, ...expenses.variableMonthly, ...expenses.investments ];
        const annualAsMonthly = [ ...expenses.fixedAnnual, ...expenses.annualSubscriptions ].map(e => ({ ...e, monthlyValue: e.annualValue / 12 }));
        const all = [...monthly, ...annualAsMonthly];

        const totalCredit = all.filter(e => e.paymentMethod === 'credit').reduce((sum, e) => sum + (e.monthlyValue || e.value), 0);
        const totalDebit = all.filter(e => e.paymentMethod === 'debit').reduce((sum, e) => sum + (e.monthlyValue || e.value), 0);
        const minimumMonthly = [ ...expenses.fixedMonthly, ...expenses.monthlySubscriptions, ...expenses.variableMonthly ].reduce((sum, e) => sum + e.value, 0);
        const totalMonthly = all.reduce((sum, e) => sum + (e.monthlyValue || e.value), 0);
        const totalAnnual = totalMonthly * 12;

        return {
            totals: { totalCredit, totalDebit, minimumMonthly, totalMonthly, totalAnnual },
        };
    }, [plan]);

    if (!plan) return <div className="text-center p-8 text-slate-500 dark:text-slate-400">Carregando plano...</div>;

    const summaryItems = [
        { label: 'Total Crédito', value: totals.totalCredit, color: 'c41136', tooltip: 'Soma de todos os gastos mensais e a parcela mensal dos gastos anuais pagos com Cartão de Crédito.' },
        { label: 'Total Débito', value: totals.totalDebit, color: '7c3aed', tooltip: 'Soma de todos os gastos mensais e a parcela mensal dos gastos anuais pagos com Débito.' },
        { label: 'Mínimo Mensal', value: totals.minimumMonthly, color: 'd97706', tooltip: 'Soma de todas as Despesas Mensais (Fixas, Variáveis e Assinaturas). Não inclui investimentos e parcelas de gastos anuais.' },
        { label: 'Total Mensal', value: totals.totalMonthly, color: '4f46e5', tooltip: 'Soma de todas as despesas mensais, investimentos e a parcela mensal de todos os gastos anuais.' },
        { label: 'Estimativa Anual', value: totals.totalAnnual, color: 'dc2626', tooltip: 'Valor do "Total Mensal" multiplicado por 12.' },
    ];

    return (
        <div className="space-y-6">
            <div className="flex flex-col md:flex-row items-center justify-between gap-4">
                <div className="flex items-center space-x-3">
                    <IconClipboardList className="h-8 w-8" style={{color: '#f71242'}} />
                    <h2 className="text-2xl font-bold text-slate-800 dark:text-slate-200">{plan.name}</h2>
                    {plan.isActive && <span className="text-xs font-semibold text-green-700 bg-green-100 dark:bg-green-900/50 dark:text-green-300 px-2 py-1 rounded-full">Plano Ativo</span>}
                </div>
                <div className="flex flex-col sm:flex-row items-stretch sm:items-center space-y-2 sm:space-y-0 sm:space-x-4 w-full md:w-auto">
                    <select value={plan.id} onChange={e => onViewedPlanChange(e.target.value)} className={formInputClasses}>
                        {plans.map(p => <option key={p.id} value={p.id}>{p.name}</option>)}
                    </select>
                    <button onClick={() => onManagePlan('openModal')} style={{backgroundColor: '#f71242'}} className="text-sm font-semibold text-white py-3 sm:py-2 px-4 rounded-lg hover:opacity-90 transition whitespace-nowrap">
                        Gerenciar Planos
                    </button>
                </div>
            </div>
           
            <div className="bg-white dark:bg-slate-800 p-6 rounded-xl shadow-sm">
                <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-5 gap-4 text-center">
                    {summaryItems.map(item => (
                        <div key={item.label} className="p-3 rounded-lg" style={{backgroundColor: `rgba(${parseInt(item.color.substring(0,2), 16)}, ${parseInt(item.color.substring(2,4), 16)}, ${parseInt(item.color.substring(4,6), 16)}, 0.1)`}}>
                            <div className="flex items-center justify-center space-x-1">
                                <h4 className="text-sm font-semibold" style={{color: `#${item.color}`}}>{item.label}</h4>
                                <Tooltip text={item.tooltip}>
                                    <IconInfo className="h-3 w-3 text-slate-400 cursor-help" style={{color: '#888888'}}/>
                                </Tooltip>
                            </div>
                            <p className="font-bold text-xl" style={{color: `#${item.color}`}}>{formatCurrency(item.value)}</p>
                        </div>
                    ))}
                </div>
            </div>

            <div className="grid grid-cols-1 lg:grid-cols-2 gap-6 items-start">
                <ExpenseTable title="Despesas Mensais Fixas" category="fixedMonthly" items={plan.expenses.fixedMonthly} onManageExpense={onManageExpense} isCollapsed={collapsedRows[0]} onToggle={() => toggleRow(0)} />
                <ExpenseTable title="Assinaturas Mensais" category="monthlySubscriptions" items={plan.expenses.monthlySubscriptions} onManageExpense={onManageExpense} isCollapsed={collapsedRows[0]} onToggle={() => toggleRow(0)} />
                <ExpenseTable title="Despesas Mensais Variáveis" category="variableMonthly" items={plan.expenses.variableMonthly} onManageExpense={onManageExpense} isCollapsed={collapsedRows[1]} onToggle={() => toggleRow(1)} />
                <ExpenseTable title="Investimentos" category="investments" items={plan.expenses.investments} onManageExpense={onManageExpense} isInvestment isCollapsed={collapsedRows[1]} onToggle={() => toggleRow(1)} />
                <ExpenseTable title="Despesas Anuais Fixas" category="fixedAnnual" items={plan.expenses.fixedAnnual} onManageExpense={onManageExpense} isAnnual isCollapsed={collapsedRows[2]} onToggle={() => toggleRow(2)} />
                <ExpenseTable title="Assinaturas Anuais" category="annualSubscriptions" items={plan.expenses.annualSubscriptions} onManageExpense={onManageExpense} isAnnual isCollapsed={collapsedRows[2]} onToggle={() => toggleRow(2)} />
            </div>
        </div>
    );
};

const ExpenseTable = ({ title, category, items, onManageExpense, isAnnual = false, isInvestment = false, isCollapsed, onToggle, showMonthlyValueForAnnual = true }) => {
    const total = useMemo(() => items.reduce((sum, item) => sum + (isAnnual ? item.annualValue : item.value), 0), [items, isAnnual]);

    const colSpan = 4 + (isAnnual ? 1 : 0) - (isAnnual && !showMonthlyValueForAnnual ? 1 : 0);

    return (
        <div className="bg-white dark:bg-slate-800 p-4 sm:p-6 rounded-xl shadow-sm flex flex-col h-full">
            <div className="flex justify-between items-center mb-4">
                <div className="flex items-center space-x-2 text-left w-full cursor-pointer" onClick={onToggle}>
                    <h3 className="text-lg font-bold text-slate-800 dark:text-slate-200">{title}</h3>
                    <IconChevronDown className={`h-5 w-5 text-slate-400 transition-transform ${isCollapsed ? '' : 'rotate-180'}`}/>
                </div>
                <button onClick={() => onManageExpense('add', category, null)} className="flex-shrink-0 flex items-center space-x-1 text-sm text-white py-1 px-3 rounded-lg hover:opacity-90 transition" style={{backgroundColor: '#f71242'}}>
                    <IconPlusCircle className="h-4 w-4"/>
                    <span>Adicionar</span>
                </button>
            </div>
            {!isCollapsed && (
                <div className="overflow-x-auto flex-grow">
                    <table className="w-full text-sm text-left text-slate-600 dark:text-slate-400">
                        <thead className="text-xs text-slate-500 dark:text-slate-400 uppercase bg-slate-50 dark:bg-slate-700/50 sticky top-0">
                            <tr>
                                <th scope="col" className="px-2 py-2 font-normal">Nome</th>
                                {isAnnual && <th scope="col" className="px-2 py-2 font-normal">Mês</th>}
                                <th scope="col" className="px-2 py-2 font-normal text-right">{isAnnual ? 'Valor Anual' : 'Valor'}</th>
                                {isAnnual && showMonthlyValueForAnnual && <th scope="col" className="px-2 py-2 font-normal text-right">Valor Mensal</th>}
                                <th scope="col" className="px-2 py-2 font-normal text-center">Pag.</th>
                                <th scope="col" className="px-2 py-2 font-normal text-center">Ações</th>
                            </tr>
                        </thead>
                        <tbody>
                            {(items && items.length > 0) ? items.map(item => (
                                <tr key={item.id} className="border-b border-slate-100 dark:border-slate-700 hover:bg-slate-50 dark:hover:bg-slate-700/50">
                                    <td className="px-2 py-2 font-medium text-slate-900 dark:text-slate-200">{item.name}</td>
                                    {isAnnual && <td className="px-2 py-2">{item.renewalMonth}</td>}
                                    <td className="px-2 py-2 text-right whitespace-nowrap">{formatCurrency(isAnnual ? item.annualValue : item.value)}</td>
                                    {isAnnual && showMonthlyValueForAnnual && <td className="px-2 py-2 text-right text-blue-600 dark:text-blue-400 font-semibold whitespace-nowrap">{formatCurrency(item.annualValue / 12)}</td>}
                                    <td className="px-2 py-2 text-center flex justify-center">{item.paymentMethod === 'credit' ? <IconCreditCard className="h-5 w-5 text-orange-500" title="Crédito"/> : <IconLandmark className="h-5 w-5 text-purple-600" title="Débito"/>}</td>
                                    <td className="px-2 py-2">
                                        <div className="flex justify-center space-x-2">
                                            <button onClick={() => onManageExpense('edit', category, item)} className="text-slate-500 dark:text-slate-400 hover:text-yellow-600 dark:hover:text-yellow-400"><IconPencil className="h-4 w-4"/></button>
                                            <button onClick={() => onManageExpense('delete', category, item)} className="text-slate-500 dark:text-slate-400 hover:text-red-600 dark:hover:text-red-400"><IconTrash2 className="h-4 w-4"/></button>
                                        </div>
                                    </td>
                                </tr>
                            )) : (
                                <tr><td colSpan={colSpan} className="text-center py-4 text-slate-500 dark:text-slate-400">Nenhum item.</td></tr>
                            )}
                        </tbody>
                    </table>
                </div>
            )}
            <div className="font-semibold text-slate-900 dark:text-slate-200 bg-slate-50 dark:bg-slate-700/50 p-2 text-right rounded-b-lg mt-auto border-t border-slate-200 dark:border-slate-700">
                Total: <span className="text-base">{formatCurrency(total)}</span>
                {isAnnual && total > 0 && showMonthlyValueForAnnual && <span className="text-blue-700 dark:text-blue-400 text-base ml-4">{formatCurrency(total / 12)} /mês</span>}
            </div>
        </div>
    );
};

const IncomeTable = ({ items, onManageItem }) => {
    const total = useMemo(() => items.reduce((sum, item) => sum + item.value, 0), [items]);

    return (
        <div className="bg-white dark:bg-slate-800 p-6 rounded-xl shadow-sm flex flex-col h-full">
            <div className="flex justify-between items-center mb-4">
                <h3 className="text-lg font-bold text-slate-800 dark:text-slate-200">Receitas</h3>
                <button onClick={() => onManageItem('add', 'income', null)} className="flex-shrink-0 flex items-center space-x-1 text-sm text-white bg-green-600 hover:bg-green-700 py-1 px-3 rounded-lg transition">
                    <IconPlusCircle className="h-4 w-4"/>
                    <span>Adicionar</span>
                </button>
            </div>
            <div className="overflow-x-auto flex-grow">
                <table className="w-full text-sm text-left text-slate-600 dark:text-slate-400">
                    <thead className="text-xs text-slate-500 dark:text-slate-400 uppercase bg-slate-50 dark:bg-slate-700/50 sticky top-0">
                        <tr>
                            <th scope="col" className="px-2 py-2 font-normal">Descrição</th>
                            <th scope="col" className="px-2 py-2 font-normal text-right">Valor</th>
                            <th scope="col" className="px-2 py-2 font-normal text-center">Ações</th>
                        </tr>
                    </thead>
                    <tbody>
                        {(items && items.length > 0) ? items.map(item => (
                            <tr key={item.id} className="border-b border-slate-100 dark:border-slate-700 hover:bg-slate-50 dark:hover:bg-slate-700/50">
                                <td className="px-2 py-2 font-medium text-slate-900 dark:text-slate-200 flex items-center space-x-2">
                                    {item.syncId && <IconBriefcase className="h-4 w-4 text-slate-400" title="Receita da Empresa"/>}
                                    <span>{item.name}</span>
                                </td>
                                <td className="px-2 py-2 text-right whitespace-nowrap">{formatCurrency(item.value)}</td>
                                <td className="px-2 py-2">
                                    <div className="flex justify-center space-x-2">
                                        <button disabled={!!item.syncId} onClick={() => onManageItem('edit', 'income', item)} className="text-slate-500 dark:text-slate-400 hover:text-yellow-600 dark:hover:text-yellow-400 disabled:opacity-50 disabled:cursor-not-allowed"><IconPencil className="h-4 w-4"/></button>
                                        <button disabled={!!item.syncId} onClick={() => onManageItem('delete', 'income', item)} className="text-slate-500 dark:text-slate-400 hover:text-red-600 dark:hover:text-red-400 disabled:opacity-50 disabled:cursor-not-allowed"><IconTrash2 className="h-4 w-4"/></button>
                                    </div>
                                </td>
                            </tr>
                        )) : (
                            <tr><td colSpan={3} className="text-center py-4 text-slate-500 dark:text-slate-400">Nenhuma receita.</td></tr>
                        )}
                    </tbody>
                </table>
            </div>
            <div className="font-semibold text-slate-900 dark:text-slate-200 bg-slate-50 dark:bg-slate-700/50 p-2 text-right rounded-b-lg mt-auto border-t border-slate-200 dark:border-slate-700">
                Total: <span className="text-base text-green-700 dark:text-green-400">{formatCurrency(total)}</span>
            </div>
        </div>
    );
}

// --- COMPONENTES BALANÇO MENSAL ---
const PieChart = ({ title, data, colors }) => {
    const total = data.reduce((sum, item) => sum + item.value, 0);
    if (total === 0) {
        return (
            <div className="flex flex-col items-center justify-center p-4 bg-white dark:bg-slate-800 rounded-xl shadow-sm h-full">
                <h3 className="text-lg font-bold text-slate-800 dark:text-slate-200">{title}</h3>
                <div className="flex items-center justify-center h-32 text-slate-500 dark:text-slate-400">
                    Sem dados para exibir
                </div>
            </div>
        );
    }

    // This sorting ensures Despesas is always first (color[0]) and Receitas is second (color[1])
    const sortedData = [...data].sort((a, b) => a.label.localeCompare(b.label));
    let accumulatedPercentage = 0;

    const polarToCartesian = (centerX, centerY, radius, angleInDegrees) => {
      var angleInRadians = (angleInDegrees-90) * Math.PI / 180.0;
      return {
        x: centerX + (radius * Math.cos(angleInRadians)),
        y: centerY + (radius * Math.sin(angleInRadians))
      };
    }

    const describeArc = (x, y, radius, startAngle, endAngle) => {
        var start = polarToCartesian(x, y, radius, endAngle);
        var end = polarToCartesian(x, y, radius, startAngle);
        var largeArcFlag = endAngle - startAngle <= 180 ? "0" : "1";
        var d = [
            "M", start.x, start.y,
            "A", radius, radius, 0, largeArcFlag, 0, end.x, end.y
        ].join(" ");
        return d;
    }

    return (
        <div className="flex flex-col items-center justify-center p-4 bg-white dark:bg-slate-800 rounded-xl shadow-sm h-full">
            <h3 className="text-lg font-bold text-slate-800 dark:text-slate-200 mb-2">{title}</h3>
            <div className="relative w-32 h-32">
                 <svg className="w-full h-full" viewBox="0 0 100 100">
                       {sortedData.map((item, index) => {
                           const percentage = (item.value / total) * 100;
                           const startAngle = (accumulatedPercentage / 100) * 360;
                           accumulatedPercentage += percentage;
                           const endAngle = (accumulatedPercentage / 100) * 360;
                           
                           // To avoid a full circle bug where arc is not drawn
                           if (endAngle - startAngle >= 360) {
                               return <circle key={item.label} cx="50" cy="50" r="45" fill="none" stroke={colors[index]} strokeWidth="10" />
                           }

                           return (
                               <path
                                   key={item.label}
                                   d={describeArc(50, 50, 45, startAngle, endAngle)}
                                   fill="none"
                                   stroke={colors[index]}
                                   strokeWidth="10"
                               />
                           );
                       })}
                 </svg>
            </div>
            <div className="mt-3 flex justify-center space-x-4">
                {sortedData.map((item, index) => (
                    item.value > 0 &&
                    <div key={item.label} className="flex items-center space-x-1 text-xs dark:text-slate-300">
                        <span className="w-3 h-3 rounded-full" style={{backgroundColor: colors[index]}}></span>
                        <span>{item.label}</span>
                    </div>
                ))}
            </div>
        </div>
    );
};


const DatePickerModal = ({ isOpen, onClose, currentDate, onDateChange }) => {
    const [year, setYear] = useState(currentDate.getFullYear());
    const months = ["Jan", "Fev", "Mar", "Abr", "Mai", "Jun", "Jul", "Ago", "Set", "Out", "Nov", "Dez"];

    const selectDate = (month) => {
        const newDate = new Date(year, month, 1);
        onDateChange(newDate);
        onClose();
    };

    if (!isOpen) return null;

    return (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/60" onClick={onClose}>
            <div className="bg-white dark:bg-slate-800 rounded-xl shadow-2xl p-6 w-full max-w-xs" onClick={e => e.stopPropagation()}>
                <div className="flex items-center justify-between mb-4">
                    <button onClick={() => setYear(y => y - 1)} disabled={year <= 2022} className="p-2 disabled:opacity-25 dark:text-slate-300"><IconChevronLeft className="h-5 w-5"/></button>
                    <span className="font-bold text-lg text-slate-700 dark:text-slate-200">{year}</span>
                    <button onClick={() => setYear(y => y + 1)} disabled={year >= new Date().getFullYear()} className="p-2 disabled:opacity-25 dark:text-slate-300"><IconChevronRight className="h-5 w-5"/></button>
                </div>
                <div className="grid grid-cols-4 gap-2">
                    {months.map((month, index) => {
                        const isCurrent = currentDate.getFullYear() === year && currentDate.getMonth() === index;
                        const isFuture = year > new Date().getFullYear() || (year === new Date().getFullYear() && index > new Date().getMonth());
                        return (
                            <button
                                key={month}
                                onClick={() => selectDate(index)}
                                disabled={isFuture}
                                className={`p-3 rounded-lg text-sm font-semibold transition ${
                                    isCurrent
                                    ? 'bg-[#f71242] text-white'
                                    : 'hover:bg-slate-100 text-slate-700 disabled:opacity-50 disabled:cursor-not-allowed dark:text-slate-300 dark:hover:bg-slate-700'
                                }`}
                            >
                                {month}
                            </button>
                        );
                    })}
                </div>
            </div>
        </div>
    );
};

 function createEmptyExpensesObject() {
   return { fixedMonthly: [], monthlySubscriptions: [], variableMonthly: [], fixedAnnual: [], annualSubscriptions: [], investments: [] };
 }

const MonthlyBalanceDashboard = ({ currentMonthData, isMonthLoading, currentDate, setCurrentDate, activePlan, onManageItem, onImportPlan }) => {
    // Estados existentes
    const [isDatePickerOpen, setDatePickerOpen] = useState(false);
    const [collapsedRows, setCollapsedRows] = useState({
        fixedMonthly: true, monthlySubscriptions: true, variableMonthly: false,
        investments: false, fixedAnnual: true, annualSubscriptions: true,
    });

    // Chave do mês atual (ex: "2025-9" para Outubro 2025)
    const currentMonthKey = `${currentDate.getFullYear()}-${currentDate.getMonth()}`;

    // Lógica de cálculo (useMemo) adaptada para usar currentMonthData
    const { actualTotals } = useMemo(() => {
      // Retorna zero se não houver dados ou estiver carregando
      if (!currentMonthData) return { actualTotals: { income: 0, expenseTotal: 0, balance: 0 } };
      
      // Garante que a estrutura exista, usando a função auxiliar como fallback
      const expenses = currentMonthData.actualExpenses || createEmptyExpensesObject();
      const income = currentMonthData.income || [];
      
      // Função auxiliar interna para calcular totais (evita repetição)
      const calculateTotal = (arr, valueField = 'value') => 
          (arr || []).reduce((sum, item) => sum + (item[valueField] || 0), 0);
      
      const expenseTotal = calculateTotal(expenses.fixedMonthly) +
                           calculateTotal(expenses.monthlySubscriptions) +
                           calculateTotal(expenses.variableMonthly) +
                           calculateTotal(expenses.fixedAnnual, 'annualValue') + // Usa 'annualValue' para anuais
                           calculateTotal(expenses.annualSubscriptions, 'annualValue') +
                           calculateTotal(expenses.investments);
                           
      const incomeTotal = calculateTotal(income);

      return {
          actualTotals: { income: incomeTotal, expenseTotal: expenseTotal, balance: incomeTotal - expenseTotal }
      };
    }, [currentMonthData]); // Recalcula apenas quando os dados do mês mudam

    // Funções de controle (mantidas como estavam no seu código original)
     const handleDateChange = (increment) => {
    if (increment === 0) { 
        setCurrentDate(new Date()); // << USA PROP
        return; 
    }
    // Usa currentDate da prop para calcular
    const newDate = new Date(currentDate.getFullYear(), currentDate.getMonth() + increment, 1);
    const minDate = new Date(2022, 0, 1);
    // Usa setCurrentDate da prop para atualizar
    if (newDate >= minDate) setCurrentDate(newDate); 
};
const handleDatePickerChange = (newDate) => { 
    setCurrentDate(newDate); // << USA PROP
};
    const toggleRow = (category) => setCollapsedRows(prev => ({ ...prev, [category]: !prev[category] }));

    // Lógica de Renderização com Loading/Erro
    if (isMonthLoading) {
        return <div className="text-center p-8 text-slate-500 dark:text-slate-400">Carregando dados do mês...</div>;
    }
    if (!currentMonthData && !isMonthLoading) { // Se terminou loading e não tem dados (erro)
        return <div className="text-center p-8 text-red-500 dark:text-red-400">Erro ao carregar dados do mês. Tente recarregar a página.</div>;
    }

    // --- RENDERIZAÇÃO PRINCIPAL DO COMPONENTE ---
    // (Adapte SEU JSX original para usar 'currentMonthData' como abaixo)
    const monthStr = currentDate.toLocaleString('pt-BR', { month: 'long' });
    const yearStr = currentDate.getFullYear();
    const displayDate = `${monthStr.charAt(0).toUpperCase() + monthStr.slice(1)} - ${yearStr}`;

    // Adapte este array se necessário para usar actualTotals
     const summaryItems = [ /* ... Seu array usando actualTotals ... */ ];
    // Adapte este array se necessário para usar actualTotals
     const incomeExpensePieData = [ /* ... Seu array usando actualTotals ... */ ];


    return (
        <div className="space-y-6">
            {/* Bloco de Seleção de Mês e Importar */}
            <div className="flex flex-col md:flex-row items-center justify-between gap-4 p-4 bg-white dark:bg-slate-800 rounded-xl shadow-sm">
                 <h2 className="text-2xl font-bold text-slate-800 dark:text-slate-200">Dashboard Pessoal</h2>
                 <div className="flex flex-col sm:flex-row items-stretch sm:items-center gap-2">
                     <div className="flex items-center space-x-2">
                         <button onClick={() => handleDateChange(-1)} className="p-2 rounded-lg hover:bg-slate-100 dark:hover:bg-slate-700 transition text-slate-500 dark:text-slate-400 hover:text-slate-800 dark:hover:text-slate-200"><IconChevronLeft className="h-6 w-6" /></button>
                         <button onClick={() => setDatePickerOpen(true)} className="font-bold text-lg text-slate-700 dark:text-slate-300 w-48 text-center capitalize hover:bg-slate-100 dark:hover:bg-slate-700 rounded-lg py-1 px-2 transition">{displayDate}</button>
                         <button onClick={() => handleDateChange(1)} className="p-2 rounded-lg hover:bg-slate-100 dark:hover:bg-slate-700 transition text-slate-500 dark:text-slate-400 hover:text-slate-800 dark:hover:text-slate-200"><IconChevronRight className="h-6 w-6" /></button>
                         <button onClick={() => handleDateChange(0)} className="p-2 rounded-lg hover:bg-slate-100 dark:hover:bg-slate-700 transition text-slate-500 dark:text-slate-400 hover:text-slate-800 dark:hover:text-slate-200" title="Voltar para o mês atual"><IconCalendarDays className="h-6 w-6" /></button>
                     </div>
                     <button onClick={() => onImportPlan(currentMonthKey)} className="flex items-center justify-center space-x-2 text-sm font-semibold py-2 px-3 rounded-lg bg-slate-200 text-slate-700 hover:bg-slate-300 transition dark:bg-slate-700 dark:text-slate-300 dark:hover:bg-slate-600">
                          <IconDownload className="h-4 w-4"/>
                          <span>Importar Plano</span>
                     </button>
                 </div>
             </div>

            {/* Bloco de Resumo e Gráfico */}
             <div className="grid grid-cols-1 lg:grid-cols-3 gap-6 items-stretch">
                 {/* Card de Resumo */}
                 <div className="bg-white dark:bg-slate-800 p-6 rounded-xl shadow-sm flex flex-col h-full">
                     <h3 className="text-lg font-bold text-slate-800 dark:text-slate-200 mb-4">Resumo do Mês</h3>
                     {/* Adapte este mapeamento ao seu JSX */}
                     <div className="space-y-4"> 
                         {summaryItems.map(item => (
                             <div key={item.label} className="flex items-center justify-between p-3 rounded-lg" style={{backgroundColor: `rgba(${parseInt(item.color.substring(1,3), 16)}, ${parseInt(item.color.substring(3,5), 16)}, ${parseInt(item.color.substring(5,7), 16)}, 0.1)`}}>
                                 {/* ... JSX do item de resumo ... */}
                             </div>
                         ))}
                     </div>
                 </div>
                 {/* Gráfico de Pizza */}
                 <PieChart title="Receitas vs. Despesas" data={incomeExpensePieData} colors={['#f71242', '#16a34a']} />
                 {/* Tabela de Receitas */}
                 <IncomeTable
                    // Usa currentMonthData ou array vazio como fallback
                    items={currentMonthData?.income || []} 
                    // Passa o monthKey como contextId para a função de gerenciamento
                    onManageItem={(action, cat, data) => onManageItem(action, 'income', data, currentMonthKey)} 
                 />
             </div>

            {/* --- Seu JSX para Tabelas de Despesas (CORRIGIDO E COMPLETO) --- */}
            <div className="grid grid-cols-1 lg:grid-cols-2 gap-6 items-start">
                 {/* PRIMEIRA COLUNA: Mensais */}
                 <div className="space-y-6">
                     {/* 1. Despesas Mensais Fixas */}
                     <ExpenseTable 
                        title="Despesas Mensais Fixas" 
                        category="fixedMonthly" 
                        items={currentMonthData?.actualExpenses?.fixedMonthly || []} 
                        onManageExpense={(action, _, data) => onManageItem(action, 'fixedMonthly', data, currentMonthKey)} 
                        isCollapsed={collapsedRows.fixedMonthly} 
                        onToggle={() => toggleRow('fixedMonthly')} 
                     />
                     {/* 2. Assinaturas Mensais */}
                     <ExpenseTable 
                        title="Assinaturas Mensais" 
                        category="monthlySubscriptions" 
                        items={currentMonthData?.actualExpenses?.monthlySubscriptions || []} 
                        onManageExpense={(action, _, data) => onManageItem(action, 'monthlySubscriptions', data, currentMonthKey)} 
                        isCollapsed={collapsedRows.monthlySubscriptions} 
                        onToggle={() => toggleRow('monthlySubscriptions')} 
                     />
                     {/* 3. Despesas Mensais Variáveis */}
                     <ExpenseTable 
                        title="Despesas Mensais Variáveis" 
                        category="variableMonthly" 
                        items={currentMonthData?.actualExpenses?.variableMonthly || []} 
                        onManageExpense={(action, _, data) => onManageItem(action, 'variableMonthly', data, currentMonthKey)} 
                        isCollapsed={collapsedRows.variableMonthly} 
                        onToggle={() => toggleRow('variableMonthly')} 
                     />
                 </div>
                 
                 {/* SEGUNDA COLUNA: Anuais e Investimentos */}
                 <div className="space-y-6">
                     {/* 4. Despesas Anuais Fixas */}
                     <ExpenseTable 
                        title="Despesas Anuais Fixas" 
                        category="fixedAnnual" 
                        items={currentMonthData?.actualExpenses?.fixedAnnual || []} 
                        onManageExpense={(action, _, data) => onManageItem(action, 'fixedAnnual', data, currentMonthKey)} 
                        isAnnual 
                        isCollapsed={collapsedRows.fixedAnnual} 
                        onToggle={() => toggleRow('fixedAnnual')} 
                        showMonthlyValueForAnnual={false} 
                     />
                     {/* 5. Assinaturas Anuais */}
                     <ExpenseTable 
                        title="Assinaturas Anuais" 
                        category="annualSubscriptions" 
                        items={currentMonthData?.actualExpenses?.annualSubscriptions || []} 
                        onManageExpense={(action, _, data) => onManageItem(action, 'annualSubscriptions', data, currentMonthKey)} 
                        isAnnual 
                        isCollapsed={collapsedRows.annualSubscriptions} 
                        onToggle={() => toggleRow('annualSubscriptions')} 
                        showMonthlyValueForAnnual={false} 
                     />
                     {/* 6. Investimentos */}
                     <ExpenseTable 
                        title="Investimentos" 
                        category="investments" 
                        items={currentMonthData?.actualExpenses?.investments || []} 
                        onManageExpense={(action, _, data) => onManageItem(action, 'investments', data, currentMonthKey)} 
                        isInvestment 
                        isCollapsed={collapsedRows.investments} 
                        onToggle={() => toggleRow('investments')} 
                     />
                 </div>
            </div>

            {/* Modal DatePicker (mantido) */}
            <DatePickerModal
                isOpen={isDatePickerOpen}
                onClose={() => setDatePickerOpen(false)}
                currentDate={currentDate}
                onDateChange={handleDatePickerChange}
            />
        </div>
    );
};


// --- COMPONENTES MODAIS ---
const ConfirmationModal = ({ isOpen, onClose, onConfirm, title, message }) => {
    if (!isOpen) return null;
    return (
        <Modal isOpen={isOpen} onClose={onClose} title={title}>
            <p className="text-slate-600 dark:text-slate-300 mb-6">{message}</p>
            <div className="flex justify-end space-x-3">
                <button onClick={onClose} className="px-6 py-2 bg-slate-200 text-slate-800 rounded-lg hover:bg-slate-300 transition dark:bg-slate-600 dark:text-slate-200 dark:hover:bg-slate-500">Cancelar</button>
                <button onClick={onConfirm} className="px-6 py-2 bg-red-600 text-white rounded-lg hover:bg-red-700 transition">Confirmar</button>
            </div>
        </Modal>
    );
};

const ItemModal = ({ isOpen, onClose, onSave, itemData, category }) => {
    const [formData, setFormData] = useState({});
    const isAnnual = category === 'fixedAnnual' || category === 'annualSubscriptions';
    const isIncome = category === 'income';

    const months = ["Janeiro", "Fevereiro", "Março", "Abril", "Maio", "Junho", "Julho", "Agosto", "Setembro", "Outubro", "Novembro", "Dezembro"];

    useEffect(() => {
        setFormData(itemData || {});
    }, [itemData]);

    const handleChange = (e) => {
        const { name, value } = e.target;
        setFormData(prev => ({ ...prev, [name]: value }));
    };

    const handleSubmit = (e) => {
        e.preventDefault();
        const finalData = { ...formData };
        if (isAnnual) {
            finalData.annualValue = parseFloat(finalData.annualValue) || 0;
        } else {
            finalData.value = parseFloat(finalData.value) || 0;
        }
        onSave(finalData, category);
    };
   
    if (!isOpen) return null;

    const title = isIncome ? 'Receita' : 'Despesa';

    return (
        <Modal isOpen={isOpen} onClose={onClose} title={itemData?.id ? `Editar ${title}` : `Adicionar ${title}`}>
            <form onSubmit={handleSubmit} className="space-y-4">
                <div>
                    <label className="block text-xs font-medium text-slate-600 dark:text-slate-400 mb-1" htmlFor="item-name">{isIncome ? "Descrição da Receita" : "Nome da Despesa"}</label>
                    <input id="item-name" type="text" name="name" value={formData.name || ''} onChange={handleChange} className={formInputClasses} required />
                </div>
               
                {isAnnual ? (
                    <div>
                        <label className="block text-xs font-medium text-slate-600 dark:text-slate-400 mb-1" htmlFor="item-annualValue">Valor Anual</label>
                        <input id="item-annualValue" type="number" name="annualValue" value={formData.annualValue || ''} onChange={handleChange} step="0.01" className={formInputClasses} required />
                    </div>
                ) : (
                    <div>
                        <label className="block text-xs font-medium text-slate-600 dark:text-slate-400 mb-1" htmlFor="item-value">Valor</label>
                        <input id="item-value" type="number" name="value" value={formData.value || ''} onChange={handleChange} step="0.01" className={formInputClasses} required />
                    </div>
                )}

                {isAnnual && (
                    <div>
                        <label className="block text-xs font-medium text-slate-600 dark:text-slate-400 mb-1" htmlFor="item-renewalMonth">Mês de Renovação</label>
                        <select id="item-renewalMonth" name="renewalMonth" value={formData.renewalMonth || ''} onChange={handleChange} className={formInputClasses} required>
                            <option value="">Selecione o Mês</option>
                            {months.map(month => <option key={month} value={month}>{month}</option>)}
                        </select>
                    </div>
                )}

                {!isIncome && (
                    <div>
                        <label className="block text-xs font-medium text-slate-600 dark:text-slate-400 mb-1" htmlFor="item-paymentMethod">Método de Pagamento</label>
                        <select id="item-paymentMethod" name="paymentMethod" value={formData.paymentMethod || 'credit'} onChange={handleChange} className={formInputClasses} required>
                            <option value="credit">Crédito</option>
                            <option value="debit">Débito</option>
                        </select>
                    </div>
                )}

                <div className="flex justify-end space-x-3 pt-4">
                    <button type="button" onClick={onClose} className="px-6 py-2 bg-slate-200 text-slate-800 rounded-lg hover:bg-slate-300 dark:bg-slate-600 dark:text-slate-200 dark:hover:bg-slate-500">Cancelar</button>
                    <button type="submit" style={{backgroundColor: "#f71242"}} className="px-6 py-2 text-white rounded-lg hover:opacity-90">Salvar</button>
                </div>
            </form>
        </Modal>
    );
};

const PlanModal = ({ isOpen, onCancel, onSave, planData }) => {
    const [name, setName] = useState('');
    const [isActive, setIsActive] = useState(false);

    useEffect(() => {
        if (planData) {
            setName(planData.name);
            setIsActive(planData.isActive);
        } else {
            setName('');
            setIsActive(false);
        }
    }, [planData]);

    const handleSubmit = (e) => {
        e.preventDefault();
        onSave({ ...planData, name, isActive });
    };

    if (!isOpen) return null;

    return (
        <Modal isOpen={isOpen} onClose={onCancel} title={planData?.id ? "Editar Plano" : "Novo Plano"}>
            <form onSubmit={handleSubmit} className="space-y-4">
                <div>
                    <label htmlFor="plan-name" className="block text-sm font-medium text-slate-700 dark:text-slate-300">Nome do Plano</label>
                    <input
                        type="text"
                        id="plan-name"
                        value={name}
                        onChange={(e) => setName(e.target.value)}
                        className={`mt-1 ${formInputClasses}`}
                        required
                    />
                </div>
                <div className="flex items-center">
                    <input
                        id="plan-active"
                        type="checkbox"
                        checked={isActive}
                        onChange={(e) => setIsActive(e.target.checked)}
                        className="h-4 w-4 rounded border-slate-300 text-[#f71242] focus:ring-[#f71242] dark:bg-slate-700 dark:border-slate-600"
                    />
                    <label htmlFor="plan-active" className="ml-2 block text-sm text-slate-900 dark:text-slate-300">
                        Marcar como plano ativo
                    </label>
                </div>
                <div className="flex justify-end space-x-3 pt-4">
                    <button type="button" onClick={onCancel} className="px-6 py-2 bg-slate-200 text-slate-800 rounded-lg hover:bg-slate-300 dark:bg-slate-600 dark:text-slate-200 dark:hover:bg-slate-500">Cancelar</button>
                    <button type="submit" style={{backgroundColor: "#f71242"}} className="px-6 py-2 text-white rounded-lg hover:opacity-90">Salvar</button>
                </div>
            </form>
        </Modal>
    );
};

const ManagePlansModal = ({ isOpen, onClose, plans, onManagePlan }) => {
    if (!isOpen) return null;

    return (
        <Modal isOpen={isOpen} onClose={onClose} title="Gerenciar Planos">
            <div className="space-y-3">
                {plans.map(plan => (
                    <div key={plan.id} className="flex items-center justify-between p-3 bg-slate-50 dark:bg-slate-700/50 rounded-lg">
                        <div className="flex items-center space-x-3">
                            <span className="font-semibold text-slate-800 dark:text-slate-200">{plan.name}</span>
                            {plan.isActive && <span className="text-xs font-semibold text-green-700 bg-green-100 dark:bg-green-900/50 dark:text-green-300 px-2 py-1 rounded-full">Ativo</span>}
                        </div>
                        <div className="flex items-center space-x-2">
                            <button onClick={() => onManagePlan('duplicate', plan)} className="p-2 text-slate-500 hover:text-blue-600 dark:text-slate-400 dark:hover:text-blue-400" title="Duplicar"><IconCopy className="h-4 w-4"/></button>
                            <button onClick={() => { onManagePlan('edit', plan); onClose(); }} className="p-2 text-slate-500 hover:text-yellow-600 dark:text-slate-400 dark:hover:text-yellow-400" title="Editar"><IconPencil className="h-4 w-4"/></button>
                            <button onClick={() => onManagePlan('delete', plan)} className="p-2 text-slate-500 hover:text-red-600 dark:text-slate-400 dark:hover:text-red-400" title="Excluir"><IconTrash2 className="h-4 w-4"/></button>
                        </div>
                    </div>
                ))}
                <button onClick={() => onManagePlan('add')} style={{color: '#f71242'}} className="w-full flex items-center justify-center space-x-2 font-semibold py-3 mt-4 rounded-lg hover:bg-red-50 dark:hover:bg-red-500/10 transition">
                    <IconPlus className="h-5 w-5"/>
                    <span>Adicionar Novo Plano</span>
                </button>
            </div>
        </Modal>
    );
};

const RecurringExpensesModal = ({ isOpen, onClose, onSave, recurringExpenses }) => {
    const [items, setItems] = useState([]);

    useEffect(() => {
        setItems(JSON.parse(JSON.stringify(recurringExpenses)));
    }, [recurringExpenses, isOpen]);

    const handleItemChange = (index, field, value) => {
        const newItems = [...items];
        newItems[index][field] = value;
        setItems(newItems);
    };

    const handleAddItem = () => {
        setItems([...items, { id: `new-${Date.now()}`, description: '', amount: '' }]);
    };
   
    const handleRemoveItem = (id) => {
        setItems(items.filter(item => item.id !== id));
    };

    const handleSave = () => {
        onSave(items.filter(item => item.description && (item.amount || item.amount === 0)));
        onClose();
    };

    if (!isOpen) return null;

    return (
        <Modal isOpen={isOpen} onClose={onClose} title="Gerenciar Despesas Recorrentes">
            <div className="space-y-4 max-h-96 overflow-y-auto pr-4">
                {items.map((item, index) => (
                    <div key={item.id}>
                        <div className="flex items-end space-x-2">
                            <div className="flex-grow">
                                <label htmlFor={`rec-desc-${index}`} className="block text-xs font-medium text-slate-600 dark:text-slate-400 mb-1">Descrição</label>
                                <input
                                    id={`rec-desc-${index}`}
                                    type="text"
                                    placeholder="Descrição"
                                    value={item.description}
                                    onChange={(e) => handleItemChange(index, 'description', e.target.value)}
                                    className={formInputClasses}
                                    readOnly={item.fixed}
                                    disabled={item.fixed}
                                />
                            </div>
                            <div className="w-32">
                                <label htmlFor={`rec-amount-${index}`} className="block text-xs font-medium text-slate-600 dark:text-slate-400 mb-1">Valor</label>
                                <input
                                    id={`rec-amount-${index}`}
                                    type="number"
                                    placeholder="Valor"
                                    value={item.amount}
                                    onChange={(e) => handleItemChange(index, 'amount', parseFloat(e.target.value) || '')}
                                    className={formInputClasses}
                                />
                            </div>
                            <div>
                                <button
                                    onClick={() => handleRemoveItem(item.id)}
                                    className="p-3 text-red-500 hover:bg-red-100 dark:hover:bg-red-900/50 rounded-lg disabled:opacity-30 disabled:cursor-not-allowed"
                                    disabled={item.fixed}
                                >
                                    <IconTrash2 className="h-5 w-5"/>
                                </button>
                            </div>
                        </div>
                    </div>
                ))}
            </div>
             <button onClick={handleAddItem} style={{color: '#f71242'}} className="text-sm font-semibold flex items-center space-x-1 hover:bg-red-50 dark:hover:bg-red-500/10 p-2 rounded-lg transition-colors mt-4">
                <IconPlusCircle className="h-5 w-5" />
                <span>Adicionar Despesa Recorrente</span>
            </button>
            <div className="flex justify-end space-x-3 mt-6">
                <button type="button" onClick={onClose} className="px-6 py-2 bg-slate-200 text-slate-800 rounded-lg hover:bg-slate-300 transition dark:bg-slate-600 dark:text-slate-200 dark:hover:bg-slate-500">Cancelar</button>
                <button type="button" onClick={handleSave} style={{backgroundColor: "#f71242"}} className="px-6 py-2 text-white rounded-lg hover:opacity-90 transition">Salvar</button>
            </div>
        </Modal>
    );
};

const BusinessExpenseModal = ({ isOpen, onClose, onSave, expenseToEdit }) => {
    const [description, setDescription] = useState('');
    const [amount, setAmount] = useState('');
    const [status, setStatus] = useState('PENDING');

    useEffect(() => {
        if (expenseToEdit) {
            setDescription(expenseToEdit.description);
            setAmount(expenseToEdit.amount);
            setStatus(expenseToEdit.status || 'PENDING');
        } else {
            setDescription('');
            setAmount('');
            setStatus('PENDING');
        }
    }, [expenseToEdit, isOpen]);

    const handleSubmit = (e) => {
        e.preventDefault();
        onSave({ ...expenseToEdit, description, amount: parseFloat(amount), status });
    };

    return (
        <Modal isOpen={isOpen} onClose={onClose} title={expenseToEdit ? "Editar Despesa" : "Nova Despesa"}>
            <form onSubmit={handleSubmit} className="space-y-4">
                <div>
                    <label htmlFor="exp-description" className="block text-xs font-medium text-slate-600 dark:text-slate-400 mb-1">Descrição</label>
                    <input id="exp-description" type="text" value={description} onChange={(e) => setDescription(e.target.value)} className={formInputClasses} required />
                </div>
                <div className="grid grid-cols-2 gap-4">
                    <div>
                        <label htmlFor="exp-amount" className="block text-xs font-medium text-slate-600 dark:text-slate-400 mb-1">Valor (R$)</label>
                        <input id="exp-amount" type="number" step="0.01" value={amount} onChange={(e) => setAmount(e.target.value)} className={formInputClasses} required />
                    </div>
                    <div>
                        <label htmlFor="exp-status" className="block text-xs font-medium text-slate-600 dark:text-slate-400 mb-1">Status</label>
                        <select id="exp-status" value={status} onChange={(e) => setStatus(e.target.value)} className={formInputClasses}>
                            <option value="PENDING">Pendente</option>
                            <option value="PAID">Pago</option>
                        </select>
                    </div>
                </div>
                 <div className="flex justify-end space-x-3 pt-4">
                    <button type="button" onClick={onClose} className="px-6 py-2 bg-slate-200 text-slate-800 rounded-lg hover:bg-slate-300 dark:bg-slate-600 dark:text-slate-200 dark:hover:bg-slate-500">Cancelar</button>
                    <button type="submit" style={{backgroundColor: "#f71242"}} className="px-6 py-2 text-white rounded-lg hover:opacity-90">Salvar</button>
                </div>
            </form>
        </Modal>
    );
};

// --- NOVOS COMPONENTES DE TELA ---
const LoginScreen = ({ onLogin, onRegister, onPasswordReset }) => {
  // 1. Estados para email, senha e para controlar o modo (login vs. cadastro)
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [isRegistering, setIsRegistering] = useState(false); // Começa em modo de login
  const [masterKey, setMasterKey] = useState('');

  // 2. Função única para lidar com o envio do formulário
  const handleSubmit = (e) => {
    e.preventDefault();
    if (isRegistering) {
      // Se estiver no modo de cadastro, chama a função onRegister
      onRegister(email, password, masterKey);
    } else {
      // Senão, chama a função onLogin
      onLogin(email, password);
    }
  }

  return (
    <div className="min-h-screen flex items-center justify-center bg-[#fef5e4] dark:bg-slate-900 px-4">
      <div className="w-full max-w-md">
        <div className="text-center mb-8">
          <svg xmlns="http://www.w3.org/2000/svg" width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" className="h-12 w-12 mx-auto text-primary"><path d="M21 12V7H5a2 2 0 0 1 0-4h14v4"></path><path d="M3 5v14a2 2 0 0 0 2 2h16v-5"></path><path d="M18 12a2 2 0 0 0-2 2c0 1.1.9 2 2 2a2 2 0 0 0 2-2c0-1.1-.9-2-2-Z"></path></svg>
          <h1 className="text-3xl font-bold text-slate-800 dark:text-white mt-4">
            {isRegistering ? 'Crie sua Conta' : 'Gestão Financeira'}
          </h1>
          <p className="text-slate-500 dark:text-slate-400">
            {isRegistering ? 'Preencha os dados para começar' : 'Acesse sua conta para continuar'}
          </p>
        </div>

        {/* 3. O formulário agora chama a nova função handleSubmit */}
        <form onSubmit={handleSubmit} className="bg-white dark:bg-slate-800 shadow-xl rounded-xl p-8 space-y-6">
          <div>
            <label className="block text-xs font-medium text-slate-600 dark:text-slate-400 mb-1" htmlFor="email">Email</label>
            <input id="email" type="email" value={email} onChange={e => setEmail(e.target.value)} className={formInputClasses} placeholder="voce@email.com" required />
          </div>
          <div>
            <div className="flex justify-between items-baseline">
              <label className="block text-xs font-medium text-slate-600 dark:text-slate-400 mb-1" htmlFor="password">Senha</label>
              {/* Oculta o "Esqueceu a senha?" durante o cadastro */}
              {!isRegistering && <button type="button" 
    onClick={() => { 
        if (email) { 
            onPasswordReset(email); 
        } else { 
            alert("Por favor, digite seu e-mail no campo acima.");
        }
    }} 
    className="text-xs font-medium text-primary hover:underline"
    style={{ padding: 0, border: 'none', background: 'none' }} // Remove estilo padrão de botão
>
    Esqueceu a senha?
</button>}
            </div>
            {/* 4. Conectamos o input de senha ao seu estado */}
            <input id="password" type="password" value={password} onChange={e => setPassword(e.target.value)} className={formInputClasses} placeholder="••••••••" required />
          </div>

{/* RENDERIZA CONDICIONALMENTE NO JSX DO LoginScreen */}
{isRegistering && (
    <div>
         <label className="block text-xs font-medium text-slate-600 dark:text-slate-400 mb-1" htmlFor="master-key">Chave de Acesso Mestra</label>
         <input id="master-key" type="password" value={masterKey} onChange={e => setMasterKey(e.target.value)} className={formInputClasses} placeholder="Digite a chave" required={isRegistering} />
    </div>
)}

          {/* 5. O texto do botão muda de acordo com o modo */}
          <button type="submit" className="w-full px-6 py-3 bg-primary text-white font-semibold rounded-lg hover:opacity-90 transition">
            {isRegistering ? 'Cadastrar' : 'Entrar'}
          </button>

          {/* 6. O link de alternância agora apenas muda o estado 'isRegistering' */}
          <div className="text-center text-sm text-slate-500 dark:text-slate-400">
            {isRegistering ? 'Já tem uma conta?' : 'Não tem uma conta?'}
            <a href="#" onClick={(e) => { e.preventDefault(); setIsRegistering(!isRegistering); }} className="font-medium text-primary hover:underline ml-1">
              {isRegistering ? 'Entrar' : 'Cadastre-se'}
            </a>
          </div>
        </form>
      </div>
    </div>
  );
};

// CHANGE: Tela de configurações agora é um Modal
const SettingsModal = ({ isOpen, onClose, userData, onSave, onUploadImage }) => {
    const [formData, setFormData] = useState(userData);
    const [avatarPreview, setAvatarPreview] = useState(userData.avatar);
    const [logoPreview, setLogoPreview] = useState(userData.companyLogo);
    const [isUploading, setIsUploading] = useState(false);
    const avatarInputRef = useRef(null);
    const logoInputRef = useRef(null);

    useEffect(() => {
        setFormData(userData);
        setAvatarPreview(userData.avatar);
        setLogoPreview(userData.companyLogo);
    }, [userData, isOpen]);

    const handleChange = (e) => {
        const { name, value, type, checked } = e.target;
        setFormData(prev => ({ ...prev, [name]: type === 'checkbox' ? checked : value }));
    };
   
    // FEATURE: Handler para o upload da Logo
    // FEATURE: Handler para o upload da Logo
    const handleLogoChange = async (e) => { // TORNA A FUNÇÃO ASYNC
        const file = e.target.files && e.target.files[0];
        if (!file) return;

        // 1. Mostra a prévia da imagem imediatamente
        const reader = new FileReader();
        reader.onloadend = () => {
            setLogoPreview(reader.result);
        };
        reader.readAsDataURL(file);

        // 2. Inicia o upload para o Firebase Storage
        setIsUploading(true);
        // Chama a prop onUploadImage (que é handleUploadImage no App)
        const url = await onUploadImage(file, `logos/${file.name}`); // Define o caminho no Storage

        // 3. Atualiza o estado do formulário APENAS com o URL retornado
        if (url) {
            setFormData(prev => ({ ...prev, companyLogo: url }));
        } else {
            // Se falhar, reseta a prévia para o valor antigo
            setLogoPreview(userData.companyLogo); 
            alert("Falha ao carregar a logo. Tente novamente."); // Alerta de erro
        }
        setIsUploading(false);
    };
   
    const handleAvatarChange = async (e) => { // TORNA A FUNÇÃO ASYNC
        const file = e.target.files && e.target.files[0];
        if (!file) return;

        // 1. Mostra a prévia
        const reader = new FileReader();
        reader.onloadend = () => {
            setAvatarPreview(reader.result);
        };
        reader.readAsDataURL(file);

        // 2. Inicia o upload para o Firebase Storage
        setIsUploading(true);
        // Define o caminho no Storage: 'avatars/UID_nome-do-arquivo.png'
        const path = `avatars/${userData.email.split('@')[0]}_${file.name}`; 
        const url = await onUploadImage(file, path);

        // 3. Atualiza o estado do formulário APENAS com o URL retornado
        if (url) {
            setFormData(prev => ({ ...prev, avatar: url }));
        } else {
             setAvatarPreview(userData.avatar);
             alert("Falha ao carregar a imagem de perfil. Tente novamente.");
        }
        setIsUploading(false);
    };
   
    const handleSubmit = (e) => {
        e.preventDefault();
        if (isUploading) return;
        onSave(formData);
        onClose();
    };

    return (
        <Modal isOpen={isOpen} onClose={onClose} title="Configurações">
            <form onSubmit={handleSubmit} className="space-y-8">
                {/* Profile Picture Section */}
                <div>
                    <h3 className="text-lg font-semibold text-slate-800 dark:text-slate-200 border-b dark:border-slate-700 pb-2 mb-4">Foto de Perfil</h3>
                    <div className="flex items-center space-x-6">
                        <img src={avatarPreview} alt="Avatar" className="h-24 w-24 rounded-full object-cover"/>
                        <div>
                            <input type="file" accept="image/*" ref={avatarInputRef} onChange={handleAvatarChange} className="hidden"/>
                            <button type="button" onClick={() => avatarInputRef.current.click()} className="flex items-center space-x-2 text-sm font-semibold py-2 px-4 rounded-lg bg-slate-200 text-slate-700 hover:bg-slate-300 transition dark:bg-slate-700 dark:text-slate-300 dark:hover:bg-slate-600">
                               <IconUploadCloud className="h-4 w-4" />
                               <span>Carregar Foto</span>
                            </button>
                            <p className="text-xs text-slate-500 dark:text-slate-400 mt-2">PNG, JPG, GIF até 5MB.</p>
                        </div>
                    </div>
                </div>

                 {/* FEATURE: Seção de Logo da Empresa */}
                 <div>
                    <h3 className="text-lg font-semibold text-slate-800 dark:text-slate-200 border-b dark:border-slate-700 pb-2 mb-4">Logo da Empresa</h3>
                    <div className="space-y-4">
                        <ToggleSwitch label="Usar logo da empresa no Topo" enabled={formData.useCompanyLogo} onChange={(checked) => setFormData(prev => ({...prev, useCompanyLogo: checked}))} />
                        {formData.useCompanyLogo && (
                             <div className="flex items-center space-x-6">
                                <div className="h-24 w-24 rounded-lg bg-slate-100 dark:bg-slate-700 flex items-center justify-center">
                                    {logoPreview ? <img src={logoPreview} alt="Logo Preview" className="max-h-full max-w-full object-contain"/> : <IconBriefcase className="h-10 w-10 text-slate-400"/>}
                                </div>
                                <div>
                                    <input type="file" accept="image/*" ref={logoInputRef} onChange={handleLogoChange} className="hidden"/>
                                    <button type="button" onClick={() => logoInputRef.current.click()} className="flex items-center space-x-2 text-sm font-semibold py-2 px-4 rounded-lg bg-slate-200 text-slate-700 hover:bg-slate-300 transition dark:bg-slate-700 dark:text-slate-300 dark:hover:bg-slate-600">
                                        <IconUploadCloud className="h-4 w-4" />
                                        <span>Carregar Logo</span>
                                    </button>
                                    <p className="text-xs text-slate-500 dark:text-slate-400 mt-2">Recomendado: imagem com fundo transparente.</p>
                                </div>
                            </div>
                        )}
                    </div>
                 </div>

                {/* User Information Section */}
                <div>
                    <h3 className="text-lg font-semibold text-slate-800 dark:text-slate-200 border-b dark:border-slate-700 pb-2 mb-4">Informações</h3>
                    <div className="space-y-4">
                        <div>
                            <label className="block text-xs font-medium text-slate-600 dark:text-slate-400 mb-1" htmlFor="name">Nome Exibido</label>
                            <input id="name" type="text" name="name" value={formData.name} onChange={handleChange} className={formInputClasses}/>
                        </div>
                         <div>
                            <label className="block text-xs font-medium text-slate-600 dark:text-slate-400 mb-1" htmlFor="company">Nome da Empresa</label>
                            <input id="company" type="text" name="company" value={formData.company} onChange={handleChange} className={formInputClasses}/>
                        </div>
                    </div>
                </div>
               
                 <div className="flex justify-end space-x-3 pt-4">
                       <button type="button" onClick={onClose} className="px-6 py-2 bg-slate-200 text-slate-800 rounded-lg hover:bg-slate-300 dark:bg-slate-600 dark:text-slate-200 dark:hover:bg-slate-500">Cancelar</button>
                    <button type="submit" disabled={isUploading} style={{backgroundColor: "#f71242"}} className="px-8 py-3 text-white font-semibold rounded-lg hover:opacity-90 transition">Salvar Alterações</button>
                 </div>
            </form>
        </Modal>
    )
}


// --- COMPONENTE PRINCIPAL DA APLICAÇÃO ---
export default function App() {

// ==========================================================
// COLE ESTE BLOCO CORRIGIDO DENTRO DA FUNÇÃO App
// ==========================================================

  // --- Estados para Autenticação ---
  const [user, setUser] = useState(null); 
  const [isLoading, setIsLoading] = useState(true);

  // Novos estados para dados do mês e carregamento
    const [currentDate, setCurrentDate] = useState(new Date());
    const [currentMonthData, setCurrentMonthData] = useState(null);
    const [isMonthLoading, setIsMonthLoading] = useState(true);

// --- Hook para "Ouvir" o Estado do Login e BUSCAR DADOS ---
  useEffect(() => {
    const unsubscribe = onAuthStateChanged(auth, async (currentUser) => {
      if (currentUser) {
        setUser(currentUser);

        // --- BUSCA DO PERFIL DO USUÁRIO (NOVO) ---
      const userRef = doc(db, "users", currentUser.uid);
      const userDoc = await getDoc(userRef);
      
      let profileData = {};
      if (userDoc.exists()) {
          profileData = userDoc.data();
      }
      
      // Define o userData inicial do estado, mesclando dados do Firebase Auth com os dados salvos
      setUserData({
          name: profileData.name || `${currentUser.email.split('@')[0]}`,
          company: profileData.company || 'Sua Empresa',
          email: currentUser.email, // Pega o email do Firebase Auth
          avatar: currentUser.photoURL || `https://placehold.co/40x40/E2E8F0/475569?text=${currentUser.email.charAt(0).toUpperCase()}`, // Pega avatar/email do Auth
          companyLogo: profileData.companyLogo || null,
          useCompanyLogo: profileData.useCompanyLogo || false,
      });

        // --- BUSCA DOS DADOS ---
        const qClients = query(collection(db, "clients"), where("userId", "==", currentUser.uid));
        const qProjects = query(collection(db, "projects"), where("userId", "==", currentUser.uid));
        const qRevenues = query(collection(db, "revenues"), where("userId", "==", currentUser.uid));
        const qTransactions = query(collection(db, "transactions"), where("userId", "==", currentUser.uid));
        const qRecurringExpenses = query(collection(db, "recurringExpenses"), where("userId", "==", currentUser.uid));
        // ADICIONADO: Query para Planos de Custo de Vida
        const qCostOfLivingPlans = query(collection(db, "costOfLivingPlans"), where("userId", "==", currentUser.uid)); 

        const [
          clientsSnapshot,
          projectsSnapshot,
          revenuesSnapshot,
          transactionsSnapshot,
          recurringExpensesSnapshot,
          costOfLivingPlansSnapshot // ADICIONADO
        ] = await Promise.all([
          getDocs(qClients),
          getDocs(qProjects),
          getDocs(qRevenues),
          getDocs(qTransactions),
          getDocs(qRecurringExpenses),
          getDocs(qCostOfLivingPlans) // ADICIONADO
        ]);

        const clientsFromDB = clientsSnapshot.docs.map(doc => ({ id: doc.id, ...doc.data() }));
        const projectsFromDB = projectsSnapshot.docs.map(doc => ({ id: doc.id, ...doc.data() }));
        const revenuesFromDB = revenuesSnapshot.docs.map(doc => ({ id: doc.id, ...doc.data() }));
        const transactionsFromDB = transactionsSnapshot.docs.map(doc => ({ id: doc.id, ...doc.data() }));
        const recurringExpensesFromDB = recurringExpensesSnapshot.docs.map(doc => ({ id: doc.id, ...doc.data() }));
        // ADICIONADO: Formata planos
        const costOfLivingPlansFromDB = costOfLivingPlansSnapshot.docs.map(doc => ({ id: doc.id, ...doc.data() }));

        setClients(clientsFromDB);
        setProjects(projectsFromDB);
        setRevenues(revenuesFromDB);
        setTransactions(transactionsFromDB);
        setRecurringExpenses(recurringExpensesFromDB);
        setCostOfLivingPlans(costOfLivingPlansFromDB); // ADICIONADO: Atualiza estado dos planos

        // Define o plano ativo ou o primeiro plano como o visualizado inicialmente
        const activeOrDefaultPlanId = costOfLivingPlansFromDB.find(p => p.isActive)?.id || (costOfLivingPlansFromDB.length > 0 ? costOfLivingPlansFromDB[0].id : null);
        setViewedPlanId(activeOrDefaultPlanId);

      } else {
        // --- USUÁRIO ESTÁ DESLOGADO ---
        setUser(null);
        setClients([]);
        setProjects([]);
        setRevenues([]);
        setTransactions([]);
        setRecurringExpenses([]);
        setCostOfLivingPlans([]); // ADICIONADO: Limpa estado dos planos
        setViewedPlanId(null); // ADICIONADO: Limpa plano visualizado
        // ... limpe todos os outros estados ...
      }
      setIsLoading(false);
    });

    return () => unsubscribe();
  }, []);
  
// Novo useEffect para buscar dados do mês no Firestore
    useEffect(() => {
        // Dentro do useEffect correto:

    // 1. Verifica usuário PRIMEIRO
    if (!user || !user.uid) {
        setIsMonthLoading(false);
        setCurrentMonthData(null);
        return;
    }

    // 2. Define currentMonthKey DEPOIS da verificação, ANTES de fetchMonthData
    const currentMonthKey = `${currentDate.getFullYear()}-${currentDate.getMonth()}`;

    // 3. Define a função fetchMonthData DEPOIS de currentMonthKey
    const fetchMonthData = async () => {
        setIsMonthLoading(true);
        // AGORA fetchMonthData pode usar currentMonthKey
        const monthDocId = `${user.uid}_${currentMonthKey}`; // Linha 2562 (aproximadamente)
        const monthRef = doc(db, "monthlyBalances", monthDocId);
        try {
            const docSnap = await getDoc(monthRef);
            if (docSnap.exists()) {
                setCurrentMonthData(docSnap.data());
            } else {
                // E pode usar aqui também
                setCurrentMonthData({
                    userId: user.uid,
                    monthKey: currentMonthKey,
                    income: [],
                    actualExpenses: createEmptyExpensesObject()
                });
            }
        } catch (error) {
            console.error("Erro ao buscar dados do balanço mensal:", error);
            setCurrentMonthData(null);
        } finally {
            setIsMonthLoading(false);
        }
    };

    // 4. Chama fetchMonthData DEPOIS de ela ser definida
    fetchMonthData();

    // O array de dependências (linha ~2591) permanece o mesmo:
    // }, [`${currentDate.getFullYear()}-${currentDate.getMonth()}`, user]); // <--- FIM DO useEffect

    // Roda de novo se o mês (currentMonthKey) ou o usuário (user) mudar
   }, [`${currentDate.getFullYear()}-${currentDate.getMonth()}`, user]);

  // --- Funções de Autenticação ---
  const handleRegister = async (email, password, masterKey) => {
    const masterKeyCorreta = import.meta.env.VITE_MASTER_KEY;

    if (!masterKeyCorreta) {
        alert("Erro de configuração: Chave Mestra não definida no sistema.");
        return;
    }

    if (masterKey !== masterKeyCorreta) {
        // FALHA: Se a chave digitada não for a chave mestra do .env
        alert("Chave de Acesso inválida. Você não tem permissão para criar uma conta.");
        return; // Interrompe o processo de registro
    }
    try {
      await createUserWithEmailAndPassword(auth, email, password);
      // O onAuthStateChanged vai automaticamente atualizar o estado do usuário
    } catch (error) {
      alert("Erro no registro: " + error.message);
    }
  };

  const handleLogin = async (email, password) => {
    try {
      await signInWithEmailAndPassword(auth, email, password);
      // O onAuthStateChanged vai automaticamente atualizar o estado do usuário
    } catch (error) {
      alert("Erro no login: " + error.message);
    }
  };

  const handleLogout = async () => {
    try {
      await signOut(auth);
      // O onAuthStateChanged vai automaticamente definir o usuário para null
    } catch (error) {
      alert("Erro ao sair: " + error.message);
    }
  };

// ==========================================================
// FIM DO BLOCO PARA COLAR
// ==========================================================

// COLE ESTE BLOCO DE CÓDIGO DE VOLTA NO SEU APP

const handlePasswordReset = async (email) => {
    try {
        // Usa a função nativa do Firebase
        await sendPasswordResetEmail(auth, email);
        alert(`Um link para redefinição de senha foi enviado para ${email}.`);
        return true;
    } catch (error) {
        console.error("Erro ao enviar e-mail de reset:", error.code);

        let message = "Ocorreu um erro. Tente novamente.";
        if (error.code === 'auth/user-not-found') {
            message = "Nenhum usuário encontrado com este e-mail.";
        }
        alert(`Erro: ${message}`);
        return false;
    }
};

const handleGoToSettings = () => setSettingsModalOpen(true);

const handleSaveSettings = (newUserData) => {
    setUserData(prev => ({ ...prev, ...newUserData }));
};

const [userData, setUserData] = useState({}); // Começa como um objeto vazio
    const [profiles] = useState([ { id: 'p1', name: 'Pessoal' }, { id: 'b1', name: 'Empresa' } ]);
    const [selectedProfileId, setSelectedProfileId] = useState('b1'); // Default to business
    const [activePersonalTab, setActivePersonalTab] = useState('monthlyBalance');
    const [activeBusinessTab, setActiveBusinessTab] = useState('dashboard');
    const [isDarkMode, setDarkMode] = useState(false);
   
    // CHANGE: State to control the settings modal
    const [isSettingsModalOpen, setSettingsModalOpen] = useState(false);
   
    // Estado para a view Empresa
    const [clients, setClients] = useState([]);
    const [projects, setProjects] = useState([]);
    const [revenues, setRevenues] = useState([]);
    const [transactions, setTransactions] = useState([]);
    const [clientModal, setClientModal] = useState({ isOpen: false, data: null });
    const [projectModal, setProjectModal] = useState({ isOpen: false, data: null });
    const [revenueModal, setRevenueModal] = useState({ isOpen: false, data: null });
    const [recurringExpenses, setRecurringExpenses] = useState([]);
    const [isRecurringModalOpen, setRecurringModalOpen] = useState(false);
    const [dashboardDate, setDashboardDate] = useState(new Date());

    // Estado para a view Pessoal
    const [costOfLivingPlans, setCostOfLivingPlans] = useState([]);
    const [viewedPlanId, setViewedPlanId] = useState(null);
    const [itemModal, setItemModal] = useState({ isOpen: false, data: null, category: null, context: null });
    const [planModal, setPlanModal] = useState({ isOpen: false, data: null });
    const [managePlansModalOpen, setManagePlansModalOpen] = useState(false);
    const [confirmation, setConfirmation] = useState({ isOpen: false, title: '', message: '', onConfirm: null });
    const [monthlyBalances, setMonthlyBalances] = useState({});
   


    // --- Handlers ---
const handleSaveClient = async (clientData) => {
    if (!user) return alert("Você precisa estar logado para salvar um cliente.");

    try {
      if (clientData.id) { 
        // Lógica de Edição (funciona como antes)
        const clientRef = doc(db, "clients", clientData.id);
        await updateDoc(clientRef, { name: clientData.name });

        // ATUALIZA A TELA INSTANTANEAMENTE (EDIÇÃO)
        setClients(prevClients => prevClients.map(client => 
          client.id === clientData.id ? { ...client, name: clientData.name } : client
        ));

      } else { 
        // ADICIONANDO UM NOVO CLIENTE
        const newClientData = {
          name: clientData.name,
          userId: user.uid
        };
        const docRef = await addDoc(collection(db, "clients"), newClientData);

        // ATUALIZA A TELA INSTANTANEAMENTE (CRIAÇÃO)
        setClients(prevClients => [...prevClients, { id: docRef.id, ...newClientData }]);
      }

    } catch (error) {
      console.error("Erro ao salvar cliente:", error);
      alert("Ocorreu um erro ao salvar o cliente.");
    } finally {
      setClientModal({ isOpen: false, data: null });
    }
  };

const handleDeleteClient = (clientToDelete) => {
    // A lógica de confirmação permanece a mesma, mas a ação de 'onConfirm' muda
    setConfirmation({
        isOpen: true, 
        title: 'Excluir Cliente', 
        message: `Tem certeza que deseja excluir o cliente "${clientToDelete.name}"?`,
        onConfirm: async () => {
          try {
            // 1. Cria uma referência para o documento que queremos apagar
            const clientRef = doc(db, "clients", clientToDelete.id);
            // 2. Apaga o documento do Firestore
            await deleteDoc(clientRef);
            
            // 3. Atualiza a lista de clientes na tela, removendo o que foi apagado
            setClients(prevClients => prevClients.filter(c => c.id !== clientToDelete.id));

          } catch (error) {
            console.error("Erro ao excluir cliente:", error);
            alert("Ocorreu um erro ao excluir o cliente.");
          } finally {
            setConfirmation({ isOpen: false });
          }
        }
    });
  };


// DENTRO de App(), DEPOIS dos useStates, ANTES dos handleSave...

const processInstallments = (installments) => {
  return installments.map(inst => {
    // Tenta pegar ano/mês. Se dueDate já for AAAA-MM-DD, usa ele.
    let year, month;
    if (inst.dueDate && inst.dueDate.includes('-')) {
        const parts = inst.dueDate.split('-');
        year = parseInt(parts[0]);
        month = parseInt(parts[1]);
    } else {
        // Se não tiver formato AAAA-MM, usa data atual como fallback
        const today = new Date();
        year = today.getFullYear();
        month = today.getMonth() + 1;
        console.warn("Formato de data inválido para parcela, usando data atual:", inst);
    }

    const installmentId = inst.id && typeof inst.id === 'string' && !inst.id.startsWith('new-') ? inst.id : Math.random().toString(36).substring(2, 9);

    return {
      id: installmentId,
      value: parseFloat(inst.value || 0),
      dueDate: new Date(Date.UTC(year, month - 1, 1)).toISOString().slice(0, 10), 
      status: inst.status || 'PENDING',
      paidOn: inst.status === 'PAID' ? (inst.paidOn || new Date().toISOString()) : null,
      nfStatus: inst.nfStatus || 'Pendente' // Inclui o nfStatus
    };
  });
};

const handleSaveUserProfile = async (newUserData) => {
    if (!user) return alert("Você precisa estar logado para salvar as configurações.");

    try {
        // 1. Prepara a referência ao documento: usamos o UID do usuário como ID do documento
        const userRef = doc(db, "users", user.uid);
        
        // 2. Prepara os dados para salvar (sem o email e avatar, que já são do Firebase Auth)
        const dataToUpdate = {
            name: newUserData.name,
            company: newUserData.company,
            companyLogo: newUserData.companyLogo || null,
            useCompanyLogo: newUserData.useCompanyLogo || false,
            // Adiciona o userId para segurança, mesmo que já esteja no doc ID
            userId: user.uid 
        };
        
        // 3. Salva/Cria o documento. setDoc cria se não existir ou atualiza se existir.
        await setDoc(userRef, dataToUpdate, { merge: true });

        // 4. Atualiza o estado local para refletir a mudança imediatamente
        setUserData(prev => ({ 
            ...prev, 
            ...dataToUpdate,
            // Mantém email e avatar do estado anterior (que vêm do Firebase Auth)
            email: prev.email, 
            avatar: prev.avatar
        }));

    } catch (error) {
        console.error("Erro ao salvar perfil do usuário:", error);
        alert("Ocorreu um erro ao salvar suas configurações.");
    }
  };


const handleSaveProject = async (projectData, newRevenuesData) => {
    if (!user) return alert("Você precisa estar logado para salvar um projeto.");

    try {
      let projectId = projectData.id;
      let isNewProject = false;

      // 1. SALVAR/ATUALIZAR O PROJETO
      if (projectId) { // Editando
        const projectRef = doc(db, "projects", projectId);
        await updateDoc(projectRef, {
          name: projectData.name,
          clientId: projectData.clientId,
          type: projectData.type,
          status: projectData.status,
        });
      } else { // Criando
        isNewProject = true;
        const newProjectData = {
          name: projectData.name,
          clientId: projectData.clientId,
          type: projectData.type,
          status: projectData.status,
          userId: user.uid
        };
        const docRef = await addDoc(collection(db, "projects"), newProjectData);
        projectId = docRef.id; // Guarda o ID do novo projeto
      }

      // 2. SALVAR AS NOVAS RECEITAS CRIADAS NO MODAL (SE HOUVER)
      if (newRevenuesData && newRevenuesData.length > 0) {
        // Usamos Promise.all para salvar todas as novas receitas em paralelo
        await Promise.all(newRevenuesData.map(newRevenue => {
          const newRevenueForDB = {
            description: newRevenue.description,
            projectId: projectId, // Associa ao projeto que acabamos de salvar/criar
            installments: processInstallments(newRevenue.installments),
            userId: user.uid // Associa ao usuário logado
          };
          return addDoc(collection(db, "revenues"), newRevenueForDB);
        }));
      }

      // --- ATUALIZA A TELA ---
      // Após salvar tudo, busca ambas as listas atualizadas do banco
      const qProjects = query(collection(db, "projects"), where("userId", "==", user.uid));
      const qRevenues = query(collection(db, "revenues"), where("userId", "==", user.uid)); // Busca receitas também

      const [projectsSnapshot, revenuesSnapshot] = await Promise.all([ // Busca ambos
          getDocs(qProjects),
          getDocs(qRevenues)
      ]);

      const projectsFromDB = projectsSnapshot.docs.map(doc => ({ id: doc.id, ...doc.data() }));
      const revenuesFromDB = revenuesSnapshot.docs.map(doc => ({ id: doc.id, ...doc.data() }));

      setProjects(projectsFromDB);
      setRevenues(revenuesFromDB); // Atualiza o estado das receitas também

    } catch (error) {
      console.error("Erro ao salvar projeto e/ou receitas:", error);
      alert("Ocorreu um erro ao salvar o projeto.");
    } finally {
      setProjectModal({ isOpen: false, data: null });
    }
  };

const handleSaveRevenue = async (revenueData) => {
    if (!user) return alert("Você precisa estar logado para salvar uma receita.");

    try {
      if (revenueData.id) { // Editando uma receita existente
        const revenueRef = doc(db, "revenues", revenueData.id);
        await updateDoc(revenueRef, {
          description: revenueData.description,
          projectId: revenueData.projectId, // Mantém o projectId
          installments: processInstallments(revenueData.installments) // Atualiza as parcelas processadas
        });
      } else { // Adicionando uma nova receita
        const newRevenueData = {
          description: revenueData.description,
          projectId: revenueData.projectId, // O ID do projeto selecionado (já deve ser o ID do Firestore)
          installments: processInstallments(revenueData.installments), // Salva as parcelas processadas
          userId: user.uid // A "etiqueta" do dono!
        };
        await addDoc(collection(db, "revenues"), newRevenueData);
      }

      // --- ATUALIZA A TELA ---
      // Após salvar, busca a lista de receitas atualizada do banco
      const q = query(collection(db, "revenues"), where("userId", "==", user.uid));
      const querySnapshot = await getDocs(q);
      const revenuesFromDB = querySnapshot.docs.map(doc => ({ id: doc.id, ...doc.data() }));
      setRevenues(revenuesFromDB);

    } catch (error) {
      console.error("Erro ao salvar receita:", error);
      alert("Ocorreu um erro ao salvar a receita.");
    } finally {
      setRevenueModal({ isOpen: false, data: null });
    }
  };


const handleDeleteProject = (projectToDelete) => {
    setConfirmation({
        isOpen: true,
        title: 'Excluir Projeto',
        message: `Tem certeza que deseja excluir o projeto "${projectToDelete.name}"?`,
        onConfirm: async () => {
          try {
            // (No futuro, aqui também deletaremos as receitas associadas a este projeto)
            
            const projectRef = doc(db, "projects", projectToDelete.id);
            await deleteDoc(projectRef);
            
            setProjects(prevProjects => prevProjects.filter(p => p.id !== projectToDelete.id));

          } catch (error) {
            console.error("Erro ao excluir projeto:", error);
            alert("Ocorreu um erro ao excluir o projeto.");
          } finally {
            setConfirmation({ isOpen: false });
          }
        }
    });
  };
   
const handleDeleteInstallment = (installmentToDelete) => {
    // Encontra a receita completa à qual a parcela pertence
    const parentRevenue = revenues.find(r => r.id === installmentToDelete.revenueId);
    if (!parentRevenue) {
      console.error("Receita pai não encontrada para a parcela:", installmentToDelete);
      return;
    }

    // Filtra para remover a parcela
    const updatedInstallments = parentRevenue.installments.filter(i => i.id !== installmentToDelete.id);

    setConfirmation({
      isOpen: true,
      title: 'Excluir Parcela',
      message: `Tem certeza que deseja excluir esta parcela?`,
      onConfirm: async () => {
        try {
          const revenueRef = doc(db, "revenues", parentRevenue.id);

          if (updatedInstallments.length > 0) {
            // Se ainda restam parcelas, atualiza a receita no Firestore
            await updateDoc(revenueRef, { installments: updatedInstallments });
            // Atualiza o estado local
             setRevenues(prevRevenues => prevRevenues.map(r => 
               r.id === parentRevenue.id ? { ...r, installments: updatedInstallments } : r
             ));
          } else {
            // Se era a última parcela, exclui a receita inteira do Firestore
            await deleteDoc(revenueRef);
             // Atualiza o estado local removendo a receita
             setRevenues(prevRevenues => prevRevenues.filter(r => r.id !== parentRevenue.id));
          }

        } catch (error) {
          console.error("Erro ao excluir parcela:", error);
          alert("Ocorreu um erro ao excluir a parcela.");
        } finally {
          setConfirmation({ isOpen: false });
        }
      }
    });
  };

  const handleSaveRecurringExpenses = async (newItems) => {
    if (!user) return alert("Você precisa estar logado para gerenciar despesas recorrentes.");

    const currentItems = recurringExpenses;
    const processedNewItems = newItems.map(item => ({
        ...item,
        amount: parseFloat(item.amount || 0) // Garante que amount seja número
    }));

    try {
        // Identifica itens a adicionar, atualizar e excluir
        const itemsToAdd = processedNewItems.filter(newItem =>
            !newItem.id || !currentItems.some(currentItem => currentItem.id === newItem.id)
        );
        const itemsToUpdate = processedNewItems.filter(newItem =>
            newItem.id &&
            currentItems.some(currentItem =>
                currentItem.id === newItem.id &&
                (currentItem.description !== newItem.description || currentItem.amount !== newItem.amount)
            )
        );
        const itemsToDelete = currentItems.filter(currentItem =>
            !currentItem.fixed && // Não exclui itens fixos
            !processedNewItems.some(newItem => newItem.id === currentItem.id)
        );

        // Executa as operações no Firestore
        const promises = [];

        itemsToAdd.forEach(item => {
            promises.push(addDoc(collection(db, "recurringExpenses"), {
                description: item.description,
                amount: item.amount,
                fixed: item.fixed || false,
                syncId: item.syncId || null,
                userId: user.uid
            }));
        });

        itemsToUpdate.forEach(item => {
             // Acha o item original para não sobrescrever 'fixed' ou 'syncId' acidentalmente
            const originalItem = currentItems.find(i => i.id === item.id);
            const dataToUpdate = {
                amount: item.amount,
                // Só atualiza descrição se não for fixo
                description: (originalItem && originalItem.fixed) ? originalItem.description : item.description
            };
            const itemRef = doc(db, "recurringExpenses", item.id);
            promises.push(updateDoc(itemRef, dataToUpdate));
        });

        itemsToDelete.forEach(item => {
            const itemRef = doc(db, "recurringExpenses", item.id);
            promises.push(deleteDoc(itemRef));
        });

        await Promise.all(promises);

        // ATUALIZA A TELA buscando a lista atualizada do Firestore
        const q = query(collection(db, "recurringExpenses"), where("userId", "==", user.uid));
        const querySnapshot = await getDocs(q);
        const recurringExpensesFromDB = querySnapshot.docs.map(doc => ({ id: doc.id, ...doc.data() }));
        setRecurringExpenses(recurringExpensesFromDB);

        // (Lógica de sincronização com Balanço Mensal será revisada depois)

    } catch (error) {
        console.error("Erro ao salvar despesas recorrentes:", error);
        alert("Ocorreu um erro ao salvar as despesas recorrentes.");
    }
    // O modal deve fechar no componente que o chamou
  };
   
    const handleAddRecurringToMonth = async (monthKey) => {
    if (!user) return alert("Você precisa estar logado para adicionar despesas.");

    const [year, month] = monthKey.split('-').map(Number);
    // Cria a data no formato AAAA-MM-DD para o primeiro dia do mês
    const targetDateStr = new Date(Date.UTC(year, month, 1)).toISOString().slice(0, 10); 
   
    // Pega a lista de modelos do estado (que já vem do Firestore)
    const recurringTemplates = recurringExpenses; 
    // Pega a lista de transações existentes (que já vem do Firestore)
    const existingTransactions = transactions; 

    try {
        // 1. Identifica as descrições das transações JÁ existentes neste mês específico
        const existingDescriptionsInMonth = new Set(
            existingTransactions
                .filter(t => {
                    // Compara apenas ano e mês da data da transação
                    return t.date && t.date.startsWith(`${year}-${String(month + 1).padStart(2, '0')}`);
                })
                .map(t => t.description)
        );

        // 2. Filtra os modelos recorrentes para adicionar apenas os que NÃO existem no mês
        const transactionsToAdd = recurringTemplates
            .filter(rec => !existingDescriptionsInMonth.has(rec.description))
            .map(rec => ({
                // Não precisa de ID aqui, o Firestore vai gerar
                profileId: 'b1', // Ou remova se não usar mais
                description: rec.description,
                amount: parseFloat(rec.amount) || 0,
                type: 'EXPENSE',
                date: targetDateStr, // Define a data para o início do mês
                status: 'PENDING',   // Status inicial padrão
                syncId: rec.syncId || null,
                userId: user.uid     // Associa ao usuário logado
            }));

        if (transactionsToAdd.length === 0) {
            alert("Todas as despesas recorrentes já existem para este mês.");
            return;
        }

        // 3. Salva CADA nova transação no Firestore (usando Promise.all)
        const promises = transactionsToAdd.map(newTransaction =>
            addDoc(collection(db, "transactions"), newTransaction)
        );
        await Promise.all(promises);

        // --- ATUALIZA A TELA ---
        // Após salvar, busca a lista completa e atualizada de transações do banco
        const q = query(collection(db, "transactions"), where("userId", "==", user.uid));
        const querySnapshot = await getDocs(q);
        const transactionsFromDB = querySnapshot.docs.map(doc => ({ id: doc.id, ...doc.data() }));
        setTransactions(transactionsFromDB);

        alert(`${transactionsToAdd.length} despesa(s) recorrente(s) adicionada(s) para este mês.`);

    } catch (error) {
        console.error("Erro ao adicionar despesas recorrentes ao mês:", error);
        alert("Ocorreu um erro ao adicionar as despesas recorrentes.");
    }
  };

    const handleAddFixedInstallments = (monthKey) => {
        const [year, month] = monthKey.split('-').map(Number);
        const activeFixedProjects = projects.filter(p => p.type === 'Fixo' && p.status === 'Ativo');
   
        setRevenues(prevRevenues => {
            const newRevenues = JSON.parse(JSON.stringify(prevRevenues));
   
            activeFixedProjects.forEach(project => {
                const projectRevenues = newRevenues.filter(r => r.projectId === project.id);
   
                projectRevenues.forEach(revenue => {
                    const alreadyExists = revenue.installments.some(inst => {
                        const instDate = new Date(inst.dueDate + 'T00:00:00Z');
                        return instDate.getUTCFullYear() === year && instDate.getUTCMonth() === month;
                    });
   
                    if (!alreadyExists) {
                        const sortedInstallments = [...revenue.installments].sort((a,b) => new Date(b.dueDate) - new Date(a.dueDate));
                        const lastInstallment = sortedInstallments[0];
                        const lastValue = lastInstallment ? lastInstallment.value : 0;
   
                        revenue.installments.push({
                            id: Math.random().toString(36).substr(2, 9),
                            value: lastValue,
                            dueDate: new Date(Date.UTC(year, month, 1)).toISOString().slice(0, 10),
                            status: 'PENDING',
                            paidOn: null,
                            nfStatus: 'Pendente'
                        });
                    }
                });
            });
            return newRevenues;
        });
    };

const handleToggleExpenseStatus = async (expenseToToggle) => {
    if (!user) return alert("Você precisa estar logado para alterar o status.");

    // Calcula o novo status (simplesmente inverte entre PAGO e PENDENTE)
    const newStatus = expenseToToggle.status === 'PAID' ? 'PENDING' : 'PAID';

    try {
      // Cria a referência para o documento da despesa ('transaction') no Firestore
      // IMPORTANTE: Assumindo que suas despesas estão na coleção "transactions"
      const expenseRef = doc(db, "transactions", expenseToToggle.id); 

      // Envia a atualização apenas do campo 'status'
      await updateDoc(expenseRef, {
        status: newStatus
      });

      // Atualiza o estado local do React
      setTransactions(prevTransactions => prevTransactions.map(t =>
        t.id === expenseToToggle.id ? { ...t, status: newStatus } : t
      ));

    } catch (error) {
      console.error("Erro ao atualizar status da despesa:", error);
      alert("Ocorreu um erro ao atualizar o status da despesa.");
    }
  };


     const handleSaveExpense = async (expenseData, monthKey) => {
    if (!user) return alert("Você precisa estar logado para salvar uma despesa.");

    // Prepara os dados a serem salvos (incluindo userId)
    const dataToSave = {
        description: expenseData.description,
        amount: parseFloat(expenseData.amount || 0),
        status: expenseData.status || 'PENDING',
        type: 'EXPENSE', // Garante que o tipo está definido
        // profileId: 'b1', // Você pode remover isso se não for mais necessário
        syncId: expenseData.syncId || null, // Mantém o syncId se existir
        userId: user.uid // A etiqueta do dono!
    };

    try {
      if (expenseData.id) { 
        // --- EDITANDO UMA DESPESA EXISTENTE ---
        // Garante que a data não seja sobrescrita acidentalmente ao editar
        dataToSave.date = expenseData.date; // Mantém a data original
        const expenseRef = doc(db, "transactions", expenseData.id);
        await updateDoc(expenseRef, dataToSave);

      } else { 
        // --- ADICIONANDO UMA NOVA DESPESA ---
        // Calcula a data baseada no monthKey (ex: "2025-10")
        const [year, month] = monthKey.split('-').map(Number);
        dataToSave.date = new Date(Date.UTC(year, month, 1)).toISOString().slice(0, 10); // Define a data
        await addDoc(collection(db, "transactions"), dataToSave);
      }

      // --- ATUALIZA A TELA ---
      // Após salvar, busca a lista de transações atualizada do banco
      const q = query(collection(db, "transactions"), where("userId", "==", user.uid));
      const querySnapshot = await getDocs(q);
      const transactionsFromDB = querySnapshot.docs.map(doc => ({ id: doc.id, ...doc.data() }));
      setTransactions(transactionsFromDB);
      
      // (A lógica de sincronização com Balanço Mensal para 'pro-labore'/'lucro' precisa ser revisada depois)

    } catch (error) {
      console.error("Erro ao salvar despesa:", error);
      alert("Ocorreu um erro ao salvar a despesa.");
    } 
    // O modal deve fechar no componente que chama essa função, não aqui
  };

    const handleDeleteExpense = (expenseToDelete) => {
    setConfirmation({
        isOpen: true,
        title: 'Excluir Despesa',
        message: `Tem certeza que deseja excluir a despesa "${expenseToDelete.description}"?`,
        onConfirm: async () => {
          if (!user) return alert("Você precisa estar logado para excluir."); // Segurança extra
          
          try {
            // Cria a referência para o documento da despesa no Firestore
            const expenseRef = doc(db, "transactions", expenseToDelete.id);
            // Apaga o documento
            await deleteDoc(expenseRef);
            
            // Atualiza o estado local removendo a despesa
            setTransactions(prevTransactions => prevTransactions.filter(t => t.id !== expenseToDelete.id));

            // (A lógica de remover do balanço mensal se for 'pro-labore'/'lucro' precisa ser revisada depois)

          } catch (error) {
            console.error("Erro ao excluir despesa:", error);
            alert("Ocorreu um erro ao excluir a despesa.");
          } finally {
            setConfirmation({ isOpen: false });
          }
        }
    });
  };

const handleToggleInstallmentStatus = async (installmentToToggle, field) => {
    // Garante que só tente atualizar se houver um usuário logado
    if (!user) return alert("Você precisa estar logado para alterar o status.");

    // 1. Encontra a receita "pai" no estado atual do React
    const parentRevenue = revenues.find(r => r.id === installmentToToggle.revenueId);
    if (!parentRevenue) {
      console.error("Receita pai não encontrada para a parcela:", installmentToToggle);
      return;
    }

    // 2. Cria a lista de parcelas atualizada
    const updatedInstallments = parentRevenue.installments.map(i => {
      if (i.id === installmentToToggle.id) {
        // Lógica para alternar o status ou nfStatus
        if (field === 'status') {
          const newStatus = i.status === 'PAID' ? 'PENDING' : 'PAID';
          return { ...i, status: newStatus, paidOn: newStatus === 'PAID' ? new Date().toISOString() : null };
        }
        if (field === 'nfStatus') {
          const newNfStatus = i.nfStatus === 'Emitida' ? 'Pendente' : 'Emitida';
          return { ...i, nfStatus: newNfStatus };
        }
      }
      return i; // Mantém as outras parcelas inalteradas
    });

    try {
      // 3. Cria uma referência para o documento da receita no Firestore
      const revenueRef = doc(db, "revenues", parentRevenue.id);

      // 4. Envia a lista completa de parcelas atualizada para o Firestore
      await updateDoc(revenueRef, {
        installments: updatedInstallments // O Firestore substitui o array antigo pelo novo
      });

      // 5. Atualiza o estado local do React para refletir a mudança imediatamente
      setRevenues(prevRevenues => prevRevenues.map(r =>
        r.id === parentRevenue.id ? { ...r, installments: updatedInstallments } : r
      ));

    } catch (error) {
      console.error("Erro ao atualizar status da parcela:", error);
      alert("Ocorreu um erro ao atualizar o status da parcela.");
      // Opcional: Reverter a mudança visual se o salvamento falhar (mais complexo)
    }
  };

const handleToggleProjectStatus = async (projectToToggle) => {
    if (!user) return alert("Você precisa estar logado para alterar o status.");

    // Calcula o próximo status no ciclo
    const statusCycle = ['Negociando', 'Ativo', 'Finalizado'];
    const currentStatusIndex = statusCycle.indexOf(projectToToggle.status);
    // Usamos % (módulo) para voltar ao início do ciclo se estiver no último status
    const nextStatus = statusCycle[(currentStatusIndex + 1) % statusCycle.length]; 

    try {
      // Cria a referência para o documento do projeto no Firestore
      const projectRef = doc(db, "projects", projectToToggle.id);

      // Envia a atualização apenas do campo 'status' para o Firestore
      await updateDoc(projectRef, {
        status: nextStatus
      });

      // Atualiza o estado local do React para a interface mudar instantaneamente
      setProjects(prevProjects => prevProjects.map(p =>
        p.id === projectToToggle.id ? { ...p, status: nextStatus } : p
      ));

    } catch (error) {
      console.error("Erro ao atualizar status do projeto:", error);
      alert("Ocorreu um erro ao atualizar o status do projeto.");
    }
  };


    // --- Handlers da View Pessoal ---
    const handleManageItem = (action, category, data, contextId = null) => {
        const context = contextId ? 'monthlyBalance' : 'costOfLife';
        if (action === 'add' || action === 'edit') {
            setItemModal({ isOpen: true, data, category, context, contextId });
        } else if (action === 'delete') {
            const itemType = category === 'income' ? 'a receita' : 'o item';
            setConfirmation({
                isOpen: true, title: `Excluir ${category === 'income' ? 'Receita' : 'Item'}`,
                message: `Tem certeza que deseja excluir ${itemType} "${data.name}"?`,
                // Dentro do onConfirm da ação 'delete' em handleManageItem:
  onConfirm: async () => {
      if (!user) { /* ... */ }

      if (context === 'costOfLife' && viewedPlanId) {
          // --- Lógica de Excluir do Plano (Já está funcionando) ---
          // ...

      } else if (context === 'monthlyBalance' && contextId) {
          // --- LÓGICA DE EXCLUIR DO BALANÇO MENSAL (Verifique se está assim) ---
          const monthDocId = `${user.uid}_${contextId}`;
          const monthRef = doc(db, "monthlyBalances", monthDocId);
          const isIncome = category === 'income';

          try {
              const docSnap = await getDoc(monthRef);
              if (!docSnap.exists()) throw new Error("Documento do mês não encontrado para exclusão.");

              let currentData = docSnap.data();
              // Acha o array correto, tratando caso não exista
              const targetArray = isIncome ? (currentData.income || []) : (currentData.actualExpenses?.[category] || []);

              // Remove o item do array
              const updatedArray = targetArray.filter(item => item.id !== data.id);

              // Atualiza o array no objeto de dados
              if (isIncome) {
                  currentData.income = updatedArray;
              } else {
                  // Garante estrutura antes de atualizar
                  if (!currentData.actualExpenses) currentData.actualExpenses = createEmptyExpensesObject();
                  currentData.actualExpenses[category] = updatedArray;
              }

              // Salva o documento atualizado de volta (sobrescreve com setDoc)
              await setDoc(monthRef, currentData);
              setCurrentMonthData(currentData);
              // Atualiza estado local (se possível, senão confia na releitura do useEffect)
              // Se setCurrentMonthData não estiver acessível:
              // A releitura no useEffect do dashboard cuidará da atualização visual.

          } catch (error) {
               console.error(`Erro ao excluir item do balanço mensal ${contextId}:`, error);
               alert("Ocorreu um erro ao excluir o item do balanço mensal.");
          } finally {
              setConfirmation({ isOpen: false });
          }
      } else {
          // ... (código para contexto inválido) ...
      }
  }
            });
        }
    };

    // Função para lidar com o upload de qualquer arquivo para o Firebase Storage
  const handleUploadImage = async (file, path) => {
    if (!user || !file) {
        console.error("Nenhum arquivo ou usuário logado para upload.");
        return null;
    }

    // Garante que o usuário tem permissão para salvar no seu próprio diretório.
    // O 'path' deve incluir o nome do arquivo. Ex: 'logos/logo_empresa.png'
    const storageRef = ref(storage, `${user.uid}/${path}`); 

    try {
        // 1. Faz o upload do arquivo
        const snapshot = await uploadBytes(storageRef, file);
        
        // 2. Pega o URL público do arquivo que acabou de ser salvo
        const url = await getDownloadURL(snapshot.ref);
        
        return url; // Retorna o link para ser salvo no Firestore

    } catch (error) {
        console.error("Erro ao fazer upload da imagem:", error);
        // Não usamos setConfirmation aqui para manter a função simples; 
        // a lógica de alerta será feita no modal.
        return null; 
    }
  };
   
    const handleSaveItem = async (itemData, category) => {
    const { context, contextId } = itemModal; // contextId aqui será o monthKey (ex: "2025-9")
    if (!user) return alert("Você precisa estar logado para salvar.");

    try {
        if (context === 'costOfLife' && viewedPlanId) {
            // --- Lógica de Salvar no Plano (Já está funcionando) ---
            const planRef = doc(db, "costOfLivingPlans", viewedPlanId);
            const currentPlan = costOfLivingPlans.find(p => p.id === viewedPlanId);
            if (!currentPlan) throw new Error("Plano atual não encontrado.");
            const updatedExpenses = JSON.parse(JSON.stringify(currentPlan.expenses || createEmptyExpensesObject()));
            // ... (lógica para adicionar/editar item em updatedExpenses[category]) ...
            const isEditing = !!itemData.id;
             let updatedCategoryArray;
             if (!Array.isArray(updatedExpenses[category])) updatedExpenses[category] = []; // Garante que é array
             if (isEditing) {
                 updatedCategoryArray = updatedExpenses[category].map(item => item.id === itemData.id ? { ...item, ...itemData } : item);
             } else {
                 updatedCategoryArray = [...updatedExpenses[category], { ...itemData, id: Math.random().toString(36).substring(2, 9) }];
             }
             updatedExpenses[category] = updatedCategoryArray;
            // --- Fim da lógica específica do plano ---

            await updateDoc(planRef, { expenses: updatedExpenses });
            setCostOfLivingPlans(prevPlans => prevPlans.map(p => p.id === viewedPlanId ? { ...p, expenses: updatedExpenses } : p));

        } else if (context === 'monthlyBalance' && contextId) {
            // --- LÓGICA DE SALVAR NO BALANÇO MENSAL (Verifique se está assim) ---
            const monthDocId = `${user.uid}_${contextId}`; // Cria ID: userId_ANO-MES
            const monthRef = doc(db, "monthlyBalances", monthDocId); // Referência ao documento
            const isEditing = !!itemData.id;
            const isIncome = category === 'income';

            // Busca o doc atual (ou prepara um novo se não existir)
            const docSnap = await getDoc(monthRef);
            let currentData = docSnap.exists() ? docSnap.data() : {
                userId: user.uid, monthKey: contextId, income: [], actualExpenses: createEmptyExpensesObject()
            };

            // Determina o array a ser modificado
            const targetArray = isIncome ? (currentData.income || []) : (currentData.actualExpenses?.[category] || []);
            let updatedArray;

            if (isEditing) {
                updatedArray = targetArray.map(item =>
                    item.id === itemData.id ? { ...item, ...itemData } : item // Atualiza o item
                );
            } else {
                // Adiciona novo item com ID
                updatedArray = [ ...targetArray, { ...itemData, id: Math.random().toString(36).substring(2, 9) } ];
            }

            // Atualiza o array correto nos dados
            if (isIncome) {
                currentData.income = updatedArray;
            } else {
                 if (!currentData.actualExpenses) currentData.actualExpenses = createEmptyExpensesObject(); // Garante estrutura
                 currentData.actualExpenses[category] = updatedArray;
            }

            // Salva/Cria o documento INTEIRO no Firestore
            await setDoc(monthRef, currentData, { merge: true }); // merge:true é seguro para criar ou atualizar
            setCurrentMonthData(currentData);
            // Atualiza o estado local do MonthlyBalanceDashboard
            // Se setCurrentMonthData não estiver acessível aqui (escopo),
            // a releitura no useEffect do dashboard cuidará da atualização visual
            // (mas uma atualização direta seria mais rápida se possível passar a função)
            // Por enquanto, vamos confiar na releitura do useEffect.

        } else {
            console.warn("handleSaveItem chamado com contexto inválido:", context, contextId);
        }

    } catch (error) {
        console.error(`Erro ao salvar item no contexto ${context}:`, error);
        alert("Ocorreu um erro ao salvar o item.");
    } finally {
        setItemModal({ isOpen: false }); // Fecha o modal
    }
  };

    const handleSavePlan = async (planData) => {
    if (!user) return alert("Você precisa estar logado para salvar um plano.");

    const isEditing = !!planData.id;
    const planToSave = {
        name: planData.name,
        isActive: planData.isActive,
        // Mantém as despesas existentes se estiver editando, ou cria um objeto vazio se for novo
        expenses: isEditing ? (costOfLivingPlans.find(p => p.id === planData.id)?.expenses || createEmptyExpensesObject()) : createEmptyExpensesObject(),
        userId: user.uid // Associa ao usuário
    };

    // Função auxiliar para criar a estrutura de despesas vazia
    function createEmptyExpensesObject() {
        return { fixedMonthly: [], monthlySubscriptions: [], variableMonthly: [], fixedAnnual: [], annualSubscriptions: [], investments: [] };
    }

    try {
        let savedPlanId = planData.id;

        // --- Lógica para garantir apenas um plano ativo ---
        // Se este plano está sendo marcado como ativo, desativa todos os outros PRIMEIRO
        if (planToSave.isActive) {
            const updates = [];
            costOfLivingPlans.forEach(p => {
                // Desativa outros planos ativos do mesmo usuário
                if (p.isActive && p.id !== planData.id && p.userId === user.uid) {
                    const planRef = doc(db, "costOfLivingPlans", p.id);
                    updates.push(updateDoc(planRef, { isActive: false }));
                }
            });
            await Promise.all(updates); // Espera todas as desativações terminarem
        }

        // --- Salvar/Atualizar o plano atual ---
        if (isEditing) { // Editando
            const planRef = doc(db, "costOfLivingPlans", planData.id);
            await updateDoc(planRef, planToSave);
        } else { // Adicionando
            const docRef = await addDoc(collection(db, "costOfLivingPlans"), planToSave);
            savedPlanId = docRef.id; // Guarda o novo ID
        }

        // --- ATUALIZA A TELA ---
        // Busca todos os planos do usuário novamente para refletir as mudanças
        const q = query(collection(db, "costOfLivingPlans"), where("userId", "==", user.uid));
        const querySnapshot = await getDocs(q);
        const plansFromDB = querySnapshot.docs.map(doc => ({ id: doc.id, ...doc.data() }));
        setCostOfLivingPlans(plansFromDB);

        // Se era um novo plano ou o plano editado foi o ativo, atualiza o viewedPlanId
        if (!isEditing || planToSave.isActive) {
            setViewedPlanId(savedPlanId);
        }

    } catch (error) {
        console.error("Erro ao salvar plano:", error);
        alert("Ocorreu um erro ao salvar o plano.");
    } finally {
        setPlanModal({ isOpen: false, data: null });
        setManagePlansModalOpen(true); // Reabre o modal de gerenciamento
    }
  };
   
const handleManagePlan = async (action, plan) => { // Tornar a função async
    if (!user) return; // Segurança

    const generateId = () => Math.random().toString(36).substring(2, 9); // Pode remover se não usar em 'add'/'edit'

    if (action === 'openModal') {
        setManagePlansModalOpen(true);
    } else if (action === 'add') {
        setManagePlansModalOpen(false);
        const existingNewPlans = costOfLivingPlans.filter(p => p.name.startsWith("Novo Plano")).length;
        const newPlanName = `Novo Plano ${existingNewPlans + 1}`;
        setPlanModal({isOpen: true, data: {name: newPlanName, isActive: false}});

    } else if (action === 'edit') {
        setManagePlansModalOpen(false);
        setPlanModal({ isOpen: true, data: plan }); // handleSavePlan cuidará do salvamento

    } else if (action === 'duplicate') {
        // --- LÓGICA DE DUPLICAR COM FIRESTORE (LIMPA) ---
        try {
            // 1. Prepara os dados do novo plano (sem o ID original)
            const newPlanData = {
                name: `${plan.name} (Cópia)`,
                isActive: false, // Cópias nunca são ativas
                // Copia as despesas ou cria estrutura vazia se não existir
                expenses: plan.expenses ? JSON.parse(JSON.stringify(plan.expenses)) : createEmptyExpensesObject(), 
                userId: user.uid // Garante o userId correto
            };

            // 2. Opcional, mas recomendado: Gera novos IDs para os itens *dentro* das despesas
            if (newPlanData.expenses) {
               Object.keys(newPlanData.expenses).forEach(category => {
                  if (Array.isArray(newPlanData.expenses[category])) { 
                     newPlanData.expenses[category] = newPlanData.expenses[category].map(item => ({
                        ...item, 
                        id: Math.random().toString(36).substring(2, 9) // Gera novo ID interno
                     }));
                  }
               });
            }

            // 3. Salva a cópia no Firestore na coleção correta
            await addDoc(collection(db, "costOfLivingPlans"), newPlanData);

            // 4. ATUALIZA A TELA buscando todos os planos novamente
            const q = query(collection(db, "costOfLivingPlans"), where("userId", "==", user.uid));
            const querySnapshot = await getDocs(q);
            const plansFromDB = querySnapshot.docs.map(doc => ({ id: doc.id, ...doc.data() }));
            setCostOfLivingPlans(plansFromDB);

        } catch(error) {
             // Mantém o log de erro para problemas reais
             console.error("Erro detalhado ao duplicar plano:", error); 
             alert("Não foi possível duplicar o plano. Verifique o console.");
        }
    
    } else if (action === 'delete') {
        // --- LÓGICA DE EXCLUIR COM FIRESTORE ---
        if (costOfLivingPlans.length <= 1) {
            alert("Não é possível excluir o último plano."); // Mantém a regra
            return;
        }
        setConfirmation({
            isOpen: true, title: 'Excluir Plano',
            message: `Tem certeza que deseja excluir o plano "${plan.name}"?`,
            onConfirm: async () => { // Torna onConfirm async
              try {
                  // Apaga o documento do Firestore
                  const planRef = doc(db, "costOfLivingPlans", plan.id);
                  await deleteDoc(planRef);

                  // Atualiza o estado local removendo o plano
                  const newPlans = costOfLivingPlans.filter(p => p.id !== plan.id);
                  let newViewedPlanId = viewedPlanId;

                  // Se o plano excluído era o ativo, torna o primeiro da lista o ativo
                  if (plan.isActive && newPlans.length > 0) {
                      newPlans[0].isActive = true; // Marca localmente
                      // Atualiza o primeiro plano no Firestore para ser ativo
                      const firstPlanRef = doc(db, "costOfLivingPlans", newPlans[0].id);
                      await updateDoc(firstPlanRef, { isActive: true });
                      newViewedPlanId = newPlans[0].id; // Atualiza o plano visualizado
                  } else if (viewedPlanId === plan.id) {
                     // Se o plano excluído era o visualizado (mas não ativo), visualiza o primeiro
                     newViewedPlanId = newPlans.length > 0 ? newPlans[0].id : null;
                  }

                  setCostOfLivingPlans(newPlans); // Atualiza a lista
                  setViewedPlanId(newViewedPlanId); // Atualiza qual está sendo visto

              } catch(error) {
                  console.error("Erro ao excluir plano:", error);
                  alert("Não foi possível excluir o plano.");
              } finally {
                  setManagePlansModalOpen(false); // Fecha o modal de gerenciamento
                  setConfirmation({ isOpen: false, onConfirm: null });
              }
            }
        });
    }
  };
   
const handleImportPlanToMonth = async (monthKey) => {
    if (!user) return setConfirmation({ isOpen: true, title: 'Erro de Login', message: 'Você precisa estar logado para importar um plano.', onConfirm: () => setConfirmation({ isOpen: false }) });

    const activePlan = costOfLivingPlans.find(p => p.isActive);
    if (!activePlan || !activePlan.expenses) {
        return setConfirmation({ isOpen: true, title: 'Plano Inativo', message: 'Nenhum plano ativo encontrado ou o plano está vazio.', onConfirm: () => setConfirmation({ isOpen: false }) });
    }

    const monthMap = { 'janeiro': 0, 'fevereiro': 1, 'março': 2, 'abril': 3, 'maio': 4, 'junho': 5, 'julho': 6, 'agosto': 7, 'setembro': 8, 'outubro': 9, 'novembro': 10, 'dezembro': 11 };
    const generateId = () => Math.random().toString(36).substring(2, 9);
    const createEmptyExpensesObject = () => ({ fixedMonthly: [], monthlySubscriptions: [], variableMonthly: [], fixedAnnual: [], annualSubscriptions: [], investments: [] });

    const monthDocId = `${user.uid}_${monthKey}`;
    const monthRef = doc(db, "monthlyBalances", monthDocId);

    try {
        const date = new Date(parseInt(monthKey.split('-')[0]), parseInt(monthKey.split('-')[1]));
        const currentMonthNumber = date.getMonth();

        // 1. Pega o documento atual do mês (ou cria um novo se não existir)
        const docSnap = await getDoc(monthRef);
        let currentMonthData = docSnap.exists() ? docSnap.data() : {
            userId: user.uid, monthKey: monthKey, income: [], actualExpenses: createEmptyExpensesObject()
        };

        // 2. Prepara as despesas importadas e mescla
        // ... (todo o código de preparação, filtragem e mesclagem que já está funcionando) ...
        const importedExpensesRaw = JSON.parse(JSON.stringify(activePlan.expenses));
        const importedExpensesFiltered = {};
        const filterAnnuals = (expenses = []) => expenses.filter(exp => {
            const renewalMonth = exp.renewalMonth?.toLowerCase().trim().normalize("NFD").replace(/[\u0300-\u036f]/g, "");
            return monthMap[renewalMonth] === currentMonthNumber;
        });

        importedExpensesFiltered.fixedAnnual = filterAnnuals(importedExpensesRaw.fixedAnnual);
        importedExpensesFiltered.annualSubscriptions = filterAnnuals(importedExpensesRaw.annualSubscriptions);
        importedExpensesFiltered.fixedMonthly = importedExpensesRaw.fixedMonthly || [];
        importedExpensesFiltered.monthlySubscriptions = importedExpensesRaw.monthlySubscriptions || [];
        importedExpensesFiltered.variableMonthly = importedExpensesRaw.variableMonthly || [];
        importedExpensesFiltered.investments = importedExpensesRaw.investments || [];

        Object.keys(importedExpensesFiltered).forEach(category => {
           if(Array.isArray(importedExpensesFiltered[category])) {
              importedExpensesFiltered[category].forEach(item => {
                  if (!item.id) item.id = generateId();
              });
           }
        });

        const mergedExpenses = { ...(currentMonthData.actualExpenses || createEmptyExpensesObject()) };
        let itemsAddedCount = 0;
        
        Object.keys(importedExpensesFiltered).forEach(category => {
           if(Array.isArray(importedExpensesFiltered[category])) {
                const existingItemsInCategory = mergedExpenses[category] || [];
                const existingNames = new Set(existingItemsInCategory.map(item => item.name));
                const itemsToAdd = importedExpensesFiltered[category].filter(item => !existingNames.has(item.name));
                
                if (itemsToAdd.length > 0) {
                   mergedExpenses[category] = [...existingItemsInCategory, ...itemsToAdd];
                   itemsAddedCount += itemsToAdd.length;
                } else if (!mergedExpenses[category]){
                    mergedExpenses[category] = [];
                }
           }
        });

        currentMonthData.actualExpenses = mergedExpenses;

        // 4. Salva o documento do mês atualizado no Firestore
        await setDoc(monthRef, currentMonthData, { merge: true });

        // 5. Atualiza o estado local
        setCurrentMonthData(currentMonthData); 

        // Substituição do Alert por Modal
        if (itemsAddedCount > 0) {
           setConfirmation({ 
               isOpen: true, 
               title: 'Importação Concluída', 
               message: `${itemsAddedCount} despesa(s) do plano importada(s) para este mês!`, 
               onConfirm: () => setConfirmation({ isOpen: false }) 
           });
        } else {
           setConfirmation({ 
               isOpen: true, 
               title: 'Importação Concluída', 
               message: "Nenhuma nova despesa do plano para importar (já existem ou não há despesas no plano).", 
               onConfirm: () => setConfirmation({ isOpen: false }) 
           });
        }


    } catch (error) {
        console.error("ERRO CRÍTICO na função Importar Plano:", error);
        setConfirmation({ 
            isOpen: true, 
            title: 'Erro de Importação', 
            message: "Ocorreu um erro ao importar as despesas do plano. Verifique o console para detalhes.", 
            onConfirm: () => setConfirmation({ isOpen: false }) 
        });
    }
  };


    const isBusinessProfile = selectedProfileId === 'b1';
    const viewedPlan = costOfLivingPlans.find(p => p.id === viewedPlanId);
    const activePlan = costOfLivingPlans.find(p => p.isActive);

const mainContent = () => {
    // Passo 1: Mostra "Carregando..." enquanto o Firebase verifica o login
    if (isLoading) {
        return <div className="min-h-screen flex items-center justify-center dark:text-white">Carregando...</div>;
    }

    // Passo 2: Se não está carregando e NÃO há usuário, mostra a tela de login
    if (!user) {
        return <LoginScreen onLogin={handleLogin} onRegister={handleRegister} onPasswordReset={handlePasswordReset}/>;
    }

    // Passo 3: Se chegou aqui, significa que há um usuário logado. Mostra o app!
    // Este é o seu código original do 'case app'
    return (
        <>
            <div className="sticky top-0 z-30 shadow-md">
                <Topbar
                    profiles={profiles}
                    selectedProfileId={selectedProfileId}
                    onProfileChange={setSelectedProfileId}
                    isDarkMode={isDarkMode}
                    onToggleDarkMode={() => setDarkMode(!isDarkMode)}
                    onGoToSettings={handleGoToSettings}
                    onLogout={handleLogout} // A função de logout do Firebase já está aqui
                    userData={userData}
                />
                <SubNav isBusinessProfile={isBusinessProfile} activePersonalTab={activePersonalTab} activeBusinessTab={activeBusinessTab} onTabChange={isBusinessProfile ? setActiveBusinessTab : setActivePersonalTab} />
            </div>
           
            <main className="p-4 sm:p-6 lg:p-8 max-w-[1400px] mx-auto">
                {isBusinessProfile ? (
                    (() => {
                        switch (activeBusinessTab) {
                            case 'dashboard': return <BusinessDashboard transactions={transactions} clients={clients} projects={projects} revenues={revenues} onEditProject={(project) => setProjectModal({ isOpen: true, data: project})} currentDate={dashboardDate} onDateChange={setDashboardDate} />;
                            case 'revenues': return <BusinessRevenues projects={projects} clients={clients} revenues={revenues} onAddRevenue={() => setRevenueModal({isOpen: true, data: null})} onEditRevenue={(revenueId) => setRevenueModal({isOpen: true, data: revenues.find(r => r.id === revenueId)})} onDeleteInstallment={handleDeleteInstallment} onAddFixedInstallments={handleAddFixedInstallments} onToggleStatus={handleToggleInstallmentStatus} />;
                            case 'expenses': return <BusinessExpenses transactions={transactions} onManageRecurring={() => setRecurringModalOpen(true)} onAddRecurringToMonth={handleAddRecurringToMonth} onSaveExpense={handleSaveExpense} onDeleteExpense={handleDeleteExpense} onToggleExpenseStatus={handleToggleExpenseStatus}/>;
                            case 'projects': return <BusinessProjects projects={projects} clients={clients} revenues={revenues} onAdd={() => setProjectModal({isOpen: true, data: null})} onEdit={(project) => setProjectModal({isOpen: true, data: project})} onDelete={handleDeleteProject} onToggleProjectStatus={handleToggleProjectStatus} />;
                            case 'clients': return <BusinessClients clients={clients} projects={projects} revenues={revenues} onAdd={() => setClientModal({isOpen: true, data: null})} onEdit={(client) => setClientModal({isOpen: true, data: client})} onDelete={handleDeleteClient} />;
                            default: return <BusinessDashboard transactions={transactions} clients={clients} projects={projects} revenues={revenues} onEditProject={(project) => setProjectModal({ isOpen: true, data: project})} currentDate={dashboardDate} onDateChange={setDashboardDate}/>;
                        }
                    })()
                ) : ( // Este 'else' corresponde ao perfil Pessoal
                    // --- INÍCIO DA MODIFICAÇÃO ---
                    <> 
                        {!isLoading && costOfLivingPlans.length === 0 ? (
                            // Se não há planos, mostra esta mensagem e botão
                            <div className="text-center p-10 bg-white dark:bg-slate-800 rounded-lg shadow">
                                <IconClipboardList className="h-16 w-16 mx-auto text-slate-400 mb-4"/>
                                <h2 className="text-2xl font-semibold text-slate-700 dark:text-slate-200 mb-2">Nenhum Plano de Custo de Vida Encontrado</h2>
                                <p className="text-slate-500 dark:text-slate-400 mb-6">Parece que você ainda não criou seu primeiro plano. Crie um para começar a organizar suas finanças pessoais.</p>
                                <button 
                                    onClick={() => setPlanModal({isOpen: true, data: {name: "Meu Primeiro Plano", isActive: true}})} 
                                    className="px-6 py-3 bg-primary text-white font-semibold rounded-lg hover:opacity-90 transition">
                                    <IconPlusCircle className="inline-block h-5 w-5 mr-2 align-text-bottom"/>
                                    Criar Primeiro Plano
                                </button>
                            </div>
                        ) : activePersonalTab === 'costOfLife' ? (
                            // Se HÁ planos e a aba é 'costOfLife', mostra o dashboard de planos
                            <CostOfLivingDashboard 
                                plan={viewedPlan} 
                                plans={costOfLivingPlans} 
                                onViewedPlanChange={setViewedPlanId} 
                                onManagePlan={handleManagePlan} 
                                onManageExpense={handleManageItem} />
                        ) : (
                            // Se HÁ planos e a aba NÃO é 'costOfLife', mostra o dashboard de balanço mensal
                            <MonthlyBalanceDashboard
                              // Passa os estados que agora vivem no App
                              currentMonthData={currentMonthData}
                              isMonthLoading={isMonthLoading}
                              currentDate={currentDate}
                              setCurrentDate={setCurrentDate} // Passa a função para mudar a data
                              // Mantém as outras props necessárias
                              activePlan={activePlan} 
                              onManageItem={handleManageItem} 
                              onImportPlan={handleImportPlanToMonth} />
                        )}
                    </>
                    // --- FIM DA MODIFICAÇÃO ---
                )}
            </main>
        </>
    );
};

    return (
        <div className={`${isDarkMode ? 'dark' : ''}`}>
            <div className="min-h-screen font-sans bg-[#fef5e4] dark:bg-slate-900">
                {mainContent()}
               
                {/* Modals */}
                <SettingsModal isOpen={isSettingsModalOpen} onClose={() => setSettingsModalOpen(false)} userData={userData} onSave={handleSaveUserProfile} onUploadImage={handleUploadImage} />
                <ClientModal isOpen={clientModal.isOpen} onClose={() => setClientModal({isOpen: false, data: null})} onSave={handleSaveClient} clientToEdit={clientModal.data} projects={projects} revenues={revenues} />
                <ProjectModal isOpen={projectModal.isOpen} onClose={() => setProjectModal({isOpen: false, data: null})} onSave={handleSaveProject} clients={clients} projectToEdit={projectModal.data} revenues={revenues} onEditRevenue={(revenueId) => { setProjectModal({isOpen: false, data: null}); setRevenueModal({isOpen: true, data: revenues.find(r => r.id === revenueId)})}} />
                <RevenueModal isOpen={revenueModal.isOpen} onClose={() => setRevenueModal({isOpen: false, data: null})} onSave={handleSaveRevenue} projects={projects} clients={clients} revenueToEdit={revenueModal.data} />
                <ItemModal isOpen={itemModal.isOpen} onClose={() => setItemModal({ isOpen: false})} onSave={handleSaveItem} itemData={itemModal.data} category={itemModal.category} />
                <PlanModal isOpen={planModal.isOpen} onCancel={() => { setPlanModal({ isOpen: false, data: null }); if (activePersonalTab==='costOfLife') setManagePlansModalOpen(true); }} onSave={handleSavePlan} planData={planModal.data} />
                <ManagePlansModal isOpen={managePlansModalOpen} onClose={() => setManagePlansModalOpen(false)} plans={costOfLivingPlans} onManagePlan={handleManagePlan} />
                <ConfirmationModal isOpen={confirmation.isOpen} onClose={() => setConfirmation({ isOpen: false })} onConfirm={confirmation.onConfirm} title={confirmation.title} message={confirmation.message} />
                <RecurringExpensesModal isOpen={isRecurringModalOpen} onClose={() => setRecurringModalOpen(false)} onSave={handleSaveRecurringExpenses} recurringExpenses={recurringExpenses} />
            </div>
        </div>
    );
}
