import { Route, Routes } from 'react-router-dom';
import AppLayout from './components/layout/AppLayout.jsx';
import ProtectedRoute from './features/auth/components/ProtectedRoute.jsx';
import LoginPage from './features/auth/pages/LoginPage.jsx';
import ForgotPasswordPage from './features/auth/pages/ForgotPasswordPage.jsx';
import HomePage from './features/home/HomePage.jsx';
import MorePlaceholderPage from './features/more/MorePlaceholderPage.jsx';
import MoreOverviewPage from './features/more/MoreOverviewPage.jsx';
import EmployeeCreatePage from './features/employees/pages/EmployeeCreatePage.jsx';
import EmployeeSearchPage from './features/employees/pages/EmployeeSearchPage.jsx';
import EmployeeEditPage from './features/employees/pages/EmployeeEditPage.jsx';
import DeletedEmployeesPage from './features/employees/pages/DeletedEmployeesPage.jsx';
import MultipleTabsPage from './features/more/tabs/MultipleTabsPage.jsx';
import MenuPage from './features/more/menu/MenuPage.jsx';
import AutocompletePage from './features/more/autocomplete/AutocompletePage.jsx';
import CollapsibleContentPage from './features/more/collapsible/CollapsibleContentPage.jsx';
import ImagesPage from './features/more/images/ImagesPage.jsx';
import SliderPage from './features/more/slider/SliderPage.jsx';
import TooltipPage from './features/more/tooltip/TooltipPage.jsx';
import PopupPage from './features/more/popup/PopupPage.jsx';
import LinksPage from './features/more/links/LinksPage.jsx';
import CssPropertiesPage from './features/more/cssProperties/CssPropertiesPage.jsx';
import IframesPage from './features/more/iframes/IframesPage.jsx';

export default function App() {
  return (
    <Routes>
      <Route path="/login" element={<LoginPage mode="user" />} />
      <Route path="/admin-login" element={<LoginPage mode="admin" />} />
      <Route path="/forgot-password" element={<ForgotPasswordPage />} />

      <Route element={<ProtectedRoute />}>
        <Route element={<AppLayout />}>
          <Route path="/" element={<HomePage />} />
          <Route path="/employees" element={<EmployeeSearchPage />} />
          <Route path="/employees/new" element={<EmployeeCreatePage />} />
          <Route path="/employees/:id/edit" element={<EmployeeEditPage />} />
          <Route path="/employees/deleted" element={<DeletedEmployeesPage />} />
          <Route path="/more/tabs" element={<MultipleTabsPage />} />
          <Route path="/more/menu" element={<MenuPage />} />
          <Route path="/more/autocomplete" element={<AutocompletePage />} />
          <Route path="/more/collapse" element={<CollapsibleContentPage />} />
          <Route path="/more/images" element={<ImagesPage />} />
          <Route path="/more/slider" element={<SliderPage />} />
          <Route path="/more/tooltip" element={<TooltipPage />} />
          <Route path="/more/popup" element={<PopupPage />} />
          <Route path="/more/links" element={<LinksPage />} />
          <Route path="/more/css-properties" element={<CssPropertiesPage />} />
          <Route path="/more/iframe" element={<IframesPage />} />
          <Route path="/more" element={<MoreOverviewPage />} />
          <Route
            path="*"
            element={
              <MorePlaceholderPage
                title="Page Not Found"
                subtitle="The requested route does not exist yet."
                icon="bi-signpost-split"
              />
            }
          />
        </Route>
      </Route>
    </Routes>
  );
}

