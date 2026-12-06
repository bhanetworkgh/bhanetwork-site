import { Navigate, Route, Routes } from 'react-router-dom';
import { Layout } from './components/Layout';
import { Home } from './pages/Home';
import { VFarm } from './pages/VFarm';
import { Privacy } from './pages/Privacy';
import { Login } from './pages/Login';
import { Terms } from './pages/Terms';
import { Support } from './pages/Support';
import { JoinAssist } from './pages/JoinAssist';
import { HelpPage } from './pages/HelpPage';
import { HELP_PAGES } from './content/help';
import { NotFound } from './pages/NotFound';

/** Every route renders inside the same layout, so navigation swaps only the page. */
export function App() {
  return (
    <Routes>
      <Route
        path="/"
        element={
          <Layout>
            <Home />
          </Layout>
        }
      />
      <Route
        path="/vfarm"
        element={
          <Layout>
            <VFarm />
          </Layout>
        }
      />
      {/* Join vFarm Assist: the four-field consent form (Y5RK, Option A). */}
      <Route
        path="/vfarm/assist"
        element={
          <Layout>
            <JoinAssist />
          </Layout>
        }
      />
      <Route
        path="/login"
        element={
          <Layout>
            <Login />
          </Layout>
        }
      />
      {/* /team is now a section of Home. Old links land there. */}
      <Route path="/team/*" element={<Navigate to={{ pathname: '/', hash: '#team' }} replace />} />
      <Route
        path="/privacy"
        element={
          <Layout>
            <Privacy />
          </Layout>
        }
      />
      <Route
        path="/terms"
        element={
          <Layout>
            <Terms />
          </Layout>
        }
      />
      <Route
        path="/support"
        element={
          <Layout>
            <Support />
          </Layout>
        }
      />
      {/* The pilot help pages, the same text vFarm Assist answers from. */}
      {HELP_PAGES.map((p) => (
        <Route
          key={p.slug}
          path={`/support/${p.slug}`}
          element={
            <Layout>
              <HelpPage slug={p.slug} />
            </Layout>
          }
        />
      ))}
      <Route
        path="*"
        element={
          <Layout notFound>
            <NotFound />
          </Layout>
        }
      />
    </Routes>
  );
}
