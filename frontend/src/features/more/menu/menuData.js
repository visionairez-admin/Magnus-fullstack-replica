export const MENU_TABS = [
  { id: 'single-menus', label: 'Single Menus' },
  { id: 'sub-menus', label: 'Sub Menus' },
];

export const SINGLE_MENUS = [
  { id: 'single-testing', label: 'Testing' },
  { id: 'single-java', label: 'Java' },
  { id: 'single-dotnet', label: '.Net' },
  { id: 'single-database', label: 'Data Base' },
];

export const SUB_MENUS = [
  {
    id: 'sub-testing',
    label: 'Testing',
    children: [
      { id: 'sub-testing-selenium', label: 'Selenium' },
      { id: 'sub-testing-manual', label: 'Manual Testing' },
      { id: 'sub-testing-db', label: 'DB Testing' },
      { id: 'sub-testing-unit', label: 'Unit Testing' },
    ],
  },
  {
    id: 'sub-java',
    label: 'JAVA',
    children: [
      { id: 'sub-java-adv', label: 'Adv Java' },
      { id: 'sub-java-core', label: 'Core Java' },
      { id: 'sub-java-spring', label: 'Spring' },
      { id: 'sub-java-hibernate', label: 'Hibernate' },
    ],
  },
  {
    id: 'sub-dotnet',
    label: '.Net',
    children: [
      { id: 'sub-dotnet-csharp', label: 'C#' },
      { id: 'sub-dotnet-aspnet', label: 'ASP.NET' },
      { id: 'sub-dotnet-adonet', label: 'ADO.NET' },
      { id: 'sub-dotnet-mvc', label: 'MVC' },
    ],
  },
  {
    id: 'sub-database',
    label: 'Database',
    children: [
      { id: 'sub-database-sql', label: 'SQL' },
      { id: 'sub-database-mysql', label: 'My Sql' },
      { id: 'sub-database-oracle', label: 'Oracle' },
      { id: 'sub-database-h2', label: 'H2' },
    ],
  },
];

