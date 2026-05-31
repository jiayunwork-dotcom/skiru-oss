import { create } from 'zustand'

export type Locale = 'en' | 'de'

interface I18nStore {
  locale: Locale
  setLocale: (locale: Locale) => void
}

const saved = (typeof localStorage !== 'undefined' ? localStorage.getItem('locale') : null) as Locale | null

export const useI18nStore = create<I18nStore>((set) => ({
  locale: saved ?? 'en',
  setLocale: (locale) => {
    localStorage.setItem('locale', locale)
    set({ locale })
  },
}))

const translations: Record<Locale, Record<string, string>> = {
  en: {
    // Sidebar
    'nav.dashboard': 'Dashboard',
    'nav.matrix': 'Matrix',
    'nav.employees': 'Employees',
    'nav.gapAnalysis': 'Gap Analysis',
    'nav.skills': 'Skills',
    'nav.roles': 'Roles',
    'nav.rolesSkills': 'Roles & Skills',
    'nav.teams': 'Teams',
    'nav.reports': 'Reports',
    'nav.settings': 'Settings',
    'nav.mainMenu': 'Main Menu',
    'nav.logout': 'Log out',

    // Dashboard
    'dashboard.title': 'Intelligence Overview',
    'dashboard.subtitle': 'Real-time talent mapping and skill gap diagnostics.',
    'dashboard.generateReport': '+ Generate Report',
    'dashboard.topPerformer': 'Top Performer',
    'dashboard.strongestDomain': 'Strongest Skill Set',
    'dashboard.noEmployees': 'No employees yet',
    'dashboard.orgStrength': 'org strength',

    // Employees
    'employees.title': 'Employees',
    'employees.subtitle': 'Browse team members and their competency profiles.',
    'employees.addEmployee': 'Add Employee',
    'employees.filterPlaceholder': 'Filter by name, role or team…',
    'employees.noResults': 'No results',
    'employees.noEmployees': 'No employees yet',
    'employees.tryDifferent': 'Try a different search term.',
    'employees.addFirst': 'Add your first employee above.',
    'employees.bulkAssign': 'Bulk Assign',
    'employees.cancel': 'Cancel',
    'employees.coverage': 'Coverage',
    'employees.roleFit': 'Role Fit',

    // Employee Profile
    'profile.backToEmployees': 'Back to Employees',
    'profile.edit': 'Edit',
    'profile.delete': 'Delete',
    'profile.aiSummary': 'AI Summary',
    'profile.generating': 'Generating…',
    'profile.roleRequirements': 'Role Requirements',
    'profile.met': 'met',
    'profile.level': 'Level',
    'profile.required': 'Required',

    // Skills
    'skills.title': 'Skills & Roles',
    'skills.subtitle': 'Manage skill definitions and role requirements for your organisation.',
    'skills.addRole': 'Add Role',
    'skills.addSkill': 'Add Skill',
    'skills.aiSuggest': 'AI Suggest',
    'skills.thinking': 'Thinking…',
    'skills.noRoles': 'No roles yet',
    'skills.noRolesDesc': 'Add your first role or generate one with AI.',
    'skills.noSkills': 'No skills yet.',
    'skills.aiSuggestions': 'AI Suggestions — click to add',
    'skills.dismiss': 'Dismiss',
    'skills.skillsRequired': 'skills required',
    'skills.skillRequired': 'skill required',

    // Teams
    'teams.title': 'Teams',
    'teams.subtitle': 'Skill coverage and composition by team.',
    'teams.newTeam': 'New Team',
    'teams.noTeams': 'No teams yet',
    'teams.noTeamsDesc': 'Create a team and assign employees to see team breakdowns.',
    'teams.members': 'members',
    'teams.member': 'member',
    'teams.avgCoverage': 'avg coverage',
    'teams.criticalGap': 'critical gap',
    'teams.criticalGaps': 'critical gaps',
    'teams.renameTeam': 'Rename team',
    'teams.deleteTeam': 'Delete team',

    // Matrix
    'matrix.title': 'Competency Matrix',
    'matrix.subtitle': 'Visualize skill distribution across the Engineering organization.',
    'matrix.filterSkills': 'Filter skills…',
    'matrix.allTeams': 'All Teams',
    'matrix.exportReport': 'Export Report',
    'matrix.employee': 'Employee',
    'matrix.teamAverage': 'Team Average',

    // Gap Analysis
    'gap.title': 'Gap Analysis',
    'gap.subtitle': 'Identify skill shortfalls and plan for growth.',
    'gap.criticalGaps': 'Critical Gaps',
    'gap.highPriority': 'High Priority',
    'gap.immediateAction': 'Immediate action required',
    'gap.noGaps': 'No gaps found',
    'gap.noGapsDesc': 'All skill requirements are currently met for this filter.',

    // Reports
    'reports.title': 'Reports',

    // Settings
    'settings.title': 'Settings',
    'settings.subtitle': 'Configure your Skiru preferences.',
    'settings.language': 'Language',
    'settings.languageDesc': 'Choose your preferred display language.',
    'settings.english': 'English',
    'settings.german': 'Deutsch',

    // Common
    'common.save': 'Save',
    'common.cancel': 'Cancel',
    'common.delete': 'Delete',
    'common.edit': 'Edit',
    'common.add': 'Add',
    'common.create': 'Create',
    'common.search': 'Search employees, skills...',
    'common.noTeam': 'No team',
  },
  de: {
    // Sidebar
    'nav.dashboard': 'Dashboard',
    'nav.matrix': 'Matrix',
    'nav.employees': 'Mitarbeiter',
    'nav.gapAnalysis': 'Lückenanalyse',
    'nav.skills': 'Fähigkeiten',
    'nav.roles': 'Rollen',
    'nav.rolesSkills': 'Rollen & Skills',
    'nav.teams': 'Teams',
    'nav.reports': 'Berichte',
    'nav.settings': 'Einstellungen',
    'nav.mainMenu': 'Hauptmenü',
    'nav.logout': 'Abmelden',

    // Dashboard
    'dashboard.title': 'Übersicht',
    'dashboard.subtitle': 'Echtzeit-Talentanalyse und Kompetenzlücken-Diagnostik.',
    'dashboard.generateReport': '+ Bericht erstellen',
    'dashboard.topPerformer': 'Top Performer',
    'dashboard.strongestDomain': 'Stärkstes Skill Set',
    'dashboard.noEmployees': 'Noch keine Mitarbeiter',
    'dashboard.orgStrength': 'Org-Stärke',

    // Employees
    'employees.title': 'Mitarbeiter',
    'employees.subtitle': 'Teammitglieder und ihre Kompetenzprofile durchsuchen.',
    'employees.addEmployee': 'Mitarbeiter hinzufügen',
    'employees.filterPlaceholder': 'Nach Name, Rolle oder Team filtern…',
    'employees.noResults': 'Keine Ergebnisse',
    'employees.noEmployees': 'Noch keine Mitarbeiter',
    'employees.tryDifferent': 'Versuchen Sie einen anderen Suchbegriff.',
    'employees.addFirst': 'Fügen Sie oben Ihren ersten Mitarbeiter hinzu.',
    'employees.bulkAssign': 'Massenänderung',
    'employees.cancel': 'Abbrechen',
    'employees.coverage': 'Abdeckung',
    'employees.roleFit': 'Rollenpassung',

    // Employee Profile
    'profile.backToEmployees': 'Zurück zu Mitarbeitern',
    'profile.edit': 'Bearbeiten',
    'profile.delete': 'Löschen',
    'profile.aiSummary': 'KI-Zusammenfassung',
    'profile.generating': 'Wird erstellt…',
    'profile.roleRequirements': 'Rollenanforderungen',
    'profile.met': 'erfüllt',
    'profile.level': 'Stufe',
    'profile.required': 'Erforderlich',

    // Skills
    'skills.title': 'Fähigkeiten & Rollen',
    'skills.subtitle': 'Skill-Definitionen und Rollenanforderungen verwalten.',
    'skills.addRole': 'Rolle hinzufügen',
    'skills.addSkill': 'Skill hinzufügen',
    'skills.aiSuggest': 'KI-Vorschlag',
    'skills.thinking': 'Denkt nach…',
    'skills.noRoles': 'Noch keine Rollen',
    'skills.noRolesDesc': 'Erstellen Sie Ihre erste Rolle oder generieren Sie eine mit KI.',
    'skills.noSkills': 'Noch keine Skills.',
    'skills.aiSuggestions': 'KI-Vorschläge — klicken zum Hinzufügen',
    'skills.dismiss': 'Schließen',
    'skills.skillsRequired': 'Skills erforderlich',
    'skills.skillRequired': 'Skill erforderlich',

    // Teams
    'teams.title': 'Teams',
    'teams.subtitle': 'Skill-Abdeckung und Zusammensetzung nach Team.',
    'teams.newTeam': 'Neues Team',
    'teams.noTeams': 'Noch keine Teams',
    'teams.noTeamsDesc': 'Erstellen Sie ein Team und weisen Sie Mitarbeiter zu.',
    'teams.members': 'Mitglieder',
    'teams.member': 'Mitglied',
    'teams.avgCoverage': 'Ø Abdeckung',
    'teams.criticalGap': 'kritische Lücke',
    'teams.criticalGaps': 'kritische Lücken',
    'teams.renameTeam': 'Team umbenennen',
    'teams.deleteTeam': 'Team löschen',

    // Matrix
    'matrix.title': 'Kompetenzmatrix',
    'matrix.subtitle': 'Skill-Verteilung in der Engineering-Organisation visualisieren.',
    'matrix.filterSkills': 'Skills filtern…',
    'matrix.allTeams': 'Alle Teams',
    'matrix.exportReport': 'Bericht exportieren',
    'matrix.employee': 'Mitarbeiter',
    'matrix.teamAverage': 'Team-Durchschnitt',

    // Gap Analysis
    'gap.title': 'Lückenanalyse',
    'gap.subtitle': 'Kompetenzlücken identifizieren und Wachstum planen.',
    'gap.criticalGaps': 'Kritische Lücken',
    'gap.highPriority': 'Hohe Priorität',
    'gap.immediateAction': 'Sofortiges Handeln erforderlich',
    'gap.noGaps': 'Keine Lücken gefunden',
    'gap.noGapsDesc': 'Alle Anforderungen sind für diesen Filter erfüllt.',

    // Reports
    'reports.title': 'Berichte',

    // Settings
    'settings.title': 'Einstellungen',
    'settings.subtitle': 'Konfigurieren Sie Ihre Skiru-Einstellungen.',
    'settings.language': 'Sprache',
    'settings.languageDesc': 'Wählen Sie Ihre bevorzugte Anzeigesprache.',
    'settings.english': 'English',
    'settings.german': 'Deutsch',

    // Common
    'common.save': 'Speichern',
    'common.cancel': 'Abbrechen',
    'common.delete': 'Löschen',
    'common.edit': 'Bearbeiten',
    'common.add': 'Hinzufügen',
    'common.create': 'Erstellen',
    'common.search': 'Mitarbeiter, Skills suchen...',
    'common.noTeam': 'Kein Team',
  },
}

export function useT() {
  const locale = useI18nStore(s => s.locale)
  return (key: string): string => translations[locale][key] ?? key
}
