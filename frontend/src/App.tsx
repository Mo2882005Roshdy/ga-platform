import { BrowserRouter, Route, Routes } from "react-router-dom";
import { QueryClient, QueryClientProvider } from "@tanstack/react-query";
import { I18nProvider } from "./lib/i18n";
import Layout from "./components/Layout";
import Home from "./pages/Home";
import Placeholder from "./pages/Placeholder";
import Login from "./pages/Login";
import Admin from "./pages/Admin";
import { AuthProvider } from "./lib/auth";
import Tools from "./pages/Tools";
import Vip from "./pages/Vip";
import Broker from "./pages/Broker";
import Education from "./pages/Education";
import Market from "./pages/Market";
import { ForgotPassword, ResetPassword, VerifyEmail } from "./pages/AuthLinks";
import Gallery from "./pages/Gallery";
import Results from "./pages/Results";
import Signals from "./pages/Signals";

const qc = new QueryClient();
const later: string[] = [];
export default function App() {
  return (
    <QueryClientProvider client={qc}>
      <I18nProvider><AuthProvider>
        <BrowserRouter basename={import.meta.env.BASE_URL}>
          <Routes>
            <Route element={<Layout />}>
              <Route index element={<Home />} />
              <Route path="signals" element={<Signals />} />
              <Route path="results" element={<Results />} />
              <Route path="tools" element={<Tools />} />
              <Route path="vip" element={<Vip />} />
              <Route path="broker" element={<Broker />} />
              <Route path="education" element={<Education />} />
              <Route path="market" element={<Market />} />
              <Route path="forgot-password" element={<ForgotPassword />} />
              <Route path="reset-password" element={<ResetPassword />} />
              <Route path="verify-email" element={<VerifyEmail />} />
              <Route path="gallery" element={<Gallery />} />
              <Route path="login" element={<Login />} />
              <Route path="admin" element={<Admin />} />
              {later.map((p) => <Route key={p} path={p} element={<Placeholder />} />)}
              <Route path="*" element={<Placeholder />} />
            </Route>
          </Routes>
        </BrowserRouter>
      </AuthProvider></I18nProvider>
    </QueryClientProvider>
  );
}
