import React, { Suspense, useEffect } from 'react';
import { BrowserRouter as Router, Routes, Route, useLocation } from 'react-router-dom';
import ReactGA from 'react-ga4';

// Initialize Google Analytics 4
ReactGA.initialize("G-QWYYQK1P9F");

// Analytics tracker component to capture pageviews on route changes
function AnalyticsTracker() {
  const location = useLocation();

  useEffect(() => {
    ReactGA.send({
      hitType: "pageview",
      page: location.pathname + location.search,
    });
  }, [location]);

  return null;
}

import Header from './components/layout/Header/Header';
import Navbar from './components/layout/Navbar';
import Footer from './components/layout/Footer';
import ScrollToTop from './components/common/Scroolltop';
import Loading from './components/Loading';
import Contactheader from './components/contactheader';
import WhatsAppButton from './components/common/WhatsAppButton';
import NotFoundPage from './pages/NotFoundPage/NotFoundPage';

// Lazy loading pages
const HomePage = React.lazy(() => import('./pages/HomePage'));
const AboutPage = React.lazy(() => import('./pages/AboutPage'));
const ProductsPage = React.lazy(() => import('./pages/ProductsPage'));
const ContactPage = React.lazy(() => import('./pages/ContactPage'));
const PublicationPage = React.lazy(() => import('./pages/PublicationPage'));
const Sumitomo = React.lazy(() => import("./pages/Sumitomo"));
const Deviser = React.lazy(() => import("./pages/Deviser"));
const Optronixfiber = React.lazy(() => import("./pages/Optronixfiber"));
const Optronixedfa = React.lazy(() => import("./pages/optronixedfa"));
const OptronixPON = React.lazy(() => import("./pages/OptronixPON"));
const SpecCATV = React.lazy(() => import("./pages/SpecCATV"));

const Sumitomoproductone = React.lazy(() => import("./features/products/sumitomo/pages/Sumitomoproductone"));
const Sumitomoproducttwo = React.lazy(() => import('./features/products/sumitomo/pages/Sumitomoproducttwo'));
const Sumitomoproductthree = React.lazy(() => import('./features/products/sumitomo/pages/Sumitomoproductthree'));
const Sumitomoproductfour = React.lazy(() => import('./features/products/sumitomo/pages/Sumitomoproductfour'));
const Sumitomoproductfive = React.lazy(() => import('./features/products/sumitomo/pages/Sumitomoproductfive'));
const Sumitomoproductsix = React.lazy(() => import('./features/products/sumitomo/pages/Sumitomoproductsix'));
const Sumitomoproductseven = React.lazy(() => import('./features/products/sumitomo/pages/Sumitomoproductseven'));
const Sumitomoproducteight = React.lazy(() => import('./features/products/sumitomo/pages/Sumitomoproducteight'));
const Sumitomoproductnine = React.lazy(() => import('./features/products/sumitomo/pages/Sumitomoproductnine'));
const Sumitomoproductten = React.lazy(() => import('./features/products/sumitomo/pages/Sumitomoproductten'));
const Sumitomoproducteleven = React.lazy(() => import('./features/products/sumitomo/pages/Sumitomoproducteleven'));
const Sumitomoproducttwelve = React.lazy(() => import('./features/products/sumitomo/pages/Sumitomoproducttwelve'));

const Deviserproductone = React.lazy(() => import('./features/products/deviser/components/Deviserproductone'));
const Deviserproducttwo = React.lazy(() => import('./features/products/deviser/components/Deviserproducttwo'));
const Deviserproductthree = React.lazy(() => import('./features/products/deviser/components/Deviserproductthree'));
const Deviserproductfour = React.lazy(() => import('./features/products/deviser/components/Deviserproductfour'));
const Deviserproductfive = React.lazy(() => import('./features/products/deviser/components/Deviserproductfive'));
const Deviserproductsix = React.lazy(() => import('./features/products/deviser/components/Deviserproductsix'));
const Deviserproductseven = React.lazy(() => import('./features/products/deviser/components/Devsierproductseven'));
const Deviserproducteight = React.lazy(() => import('./features/products/deviser/components/Deviserproducteight'));
const Deviserproductnine = React.lazy(() => import('./features/products/deviser/components/Deviserproductnine'));

const Optronixponproductone = React.lazy(() => import('./features/products/optronix_pon/components/Optronixponproductone'));
const Optronixponproducttwo = React.lazy(() => import('./features/products/optronix_pon/components/Optronixponproducttwo'));
const Optronixponproductthree = React.lazy(() => import('./features/products/optronix_pon/components/Optronixponproductthree'));
const Optronixponproductfour = React.lazy(() => import('./features/products/optronix_pon/components/Optronixponproductfour'));
const Optronixponproductfive = React.lazy(() => import('./features/products/optronix_pon/components/Optronixponproductfive'));

const Optronixponproducteight = React.lazy(() => import('./features/products/optronix_pon/components/Optronixponproducteight'));
const Optronixponproductnine = React.lazy(() => import('./features/products/optronix_pon/components/Optronixponproductnine'));
const Optronixponproductten = React.lazy(() => import('./features/products/optronix_pon/components/Optronixponproductten'));
const Optronixponproducteleven = React.lazy(() => import('./features/products/optronix_pon/components/Optronixponproducteleven'));
const Optronixponproducttwelve = React.lazy(() => import('./features/products/optronix_pon/components/Optronixponproducttwelve'));
const Optronixponproductthirteen = React.lazy(() => import('./features/products/optronix_pon/components/Optronixponproductthirteen'));

const Optronixfiberproductone = React.lazy(() => import('./features/products/optronix_fiber/components/Optronixfiberproductone'));
const Optronixfiberproducttwo = React.lazy(() => import('./features/products/optronix_fiber/components/Optronixfiberproducttwo'));
const Optronixfiberproductthree = React.lazy(() => import('./features/products/optronix_fiber/components/Optronixfiberproductthree'));
const Optronixfiberproductfour = React.lazy(() => import('./features/products/optronix_fiber/components/Optronixfiberproductfour'));
const Optronixfiberproductfive = React.lazy(() => import('./features/products/optronix_fiber/components/Optronixfiberproductfive'));

const Optronixfiberproductseven = React.lazy(() => import('./features/products/optronix_fiber/components/Optronixfiberproductseven'));
const Optronixfiberproducteight = React.lazy(() => import('./features/products/optronix_fiber/components/Optronixfiberproducteight'));
const Optronixfiberproductnine = React.lazy(() => import('./features/products/optronix_fiber/components/Optronixfiberproductnine'));
const Optronixfiberproductten = React.lazy(() => import('./features/products/optronix_fiber/components/Optronixfiberproductten'));
const Optronixfiberproducteleven = React.lazy(() => import('./features/products/optronix_fiber/components/Optronixfiberproducteleven'));
const Optronixfiberproducttwelve = React.lazy(() => import('./features/products/optronix_fiber/components/Optronixfiberproducttwelve'));
const Optronixfiberproductthirteen = React.lazy(() => import('./features/products/optronix_fiber/components/Optronixfiberproductthirteen'));

const Optronixedfaproductone = React.lazy(() => import('./features/products/optronix_edfa/components/Optronixedfaproductone'));
const Optronixedfaproducttwo = React.lazy(() => import('./features/products/optronix_edfa/components/Optronixedfaproducttwo'));
const Optronixedfaproductthree = React.lazy(() => import('./features/products/optronix_edfa/components/Optronixedfaproductthree'));
const Optronixedfaproductfour = React.lazy(() => import('./features/products/optronix_edfa/components/Optronixedfaproductfour'));
const Optronixedfaproductfive = React.lazy(() => import('./features/products/optronix_edfa/components/Optronixedfaproductfive'));
const Optronixedfaproductsix = React.lazy(() => import('./features/products/optronix_edfa/components/Optronixedfaproductsix'));
const Optronixedfaproductseven = React.lazy(() => import('./features/products/optronix_edfa/components/Optronixedfaproductseven'));
const Optronixedfaproducteight = React.lazy(() => import('./features/products/optronix_edfa/components/Optronixedfaproducteight'));
const Optronixedfaproductnine = React.lazy(() => import('./features/products/optronix_edfa/components/Optronixedfaproductnine'));
const Optronixedfaproductten = React.lazy(() => import('./features/products/optronix_edfa/components/Optronixedfaproductten'));
const Optronixedfaproducteleven = React.lazy(() => import('./features/products/optronix_edfa/components/Optronixedfaproducteleven'));
const Optronixedfaproducttwelve = React.lazy(() => import('./features/products/optronix_edfa/components/Optronixedfaproducttwelve'));
const Optronixedfaproductthirteen = React.lazy(() => import('./features/products/optronix_edfa/components/Optronixedfaproductthirteen'));
const Optronixedfaproductfourteen = React.lazy(() => import('./features/products/optronix_edfa/components/Optronixedfaproductfourteen'));

const GalleryPage = React.lazy(() => import('./pages/Gallery'));
const BranchGalleryPage = React.lazy(() => import('./pages/BranchGalleryPage'));
const Partner = React.lazy(() => import('./components/partner'));
const Educationalpage = React.lazy(() => import('./components/educationalpage'));
const Landingabout = React.lazy(() => import('./components/LandingAbout'));
const Ofcpage = React.lazy(() => import('./components/ems/ofcpage'));
const TutorialsPage = React.lazy(() => import('./pages/TutorialsPage'));
const SurfaceMountingPage = React.lazy(() => import('./pages/SurfaceMountingPage'));
const SmtShowcase = React.lazy(() => import('./pages/SmtShowcase'));
const DistributorPage = React.lazy(() => import('./pages/DistributorPage/DistributorPage'));


function App() {
  return (
    <Router>
      <AnalyticsTracker />
      <WhatsAppButton />
      <ScrollToTop />
      <Header />
      <Navbar />
      <main id="main-content">
        <Suspense fallback={<Loading />}>
          <Routes>
            <Route path="/" element={<HomePage />} />
            <Route path="/about" element={<AboutPage />} />
            <Route path="/products" element={<ProductsPage />} />
            <Route path="/contact" element={<ContactPage />} />
            <Route path="/contactheader" element={<Contactheader />} />
            <Route path="/publication" element={<PublicationPage />} />
            <Route path="/sumitomo" element={<Sumitomo />} />
            <Route path="/deviser" element={<Deviser />} />
            <Route path="/optronix-fiber" element={<Optronixfiber />} />
            <Route path="/optronix-pon" element={<OptronixPON />} />
            <Route path="/spec-catv" element={<SpecCATV />} />
            <Route path="/sumitomo/S1V" element={<Sumitomoproductone />} />
            <Route path="/sumitomo/S1VULTRA" element={<Sumitomoproducttwo />} />
            <Route path="/sumitomo/Z2C" element={<Sumitomoproductthree />} />
            <Route path="/sumitomo/W1C" element={<Sumitomoproductfour />} />
            <Route path="/sumitomo/82CPLUS" element={<Sumitomoproductfive />} />
            <Route path="/sumitomo/82M12" element={<Sumitomoproductsix />} />
            <Route path="/sumitomo/FC8R" element={<Sumitomoproductseven />} />
            <Route path="/sumitomo/S70" element={<Sumitomoproducteight />} />
            <Route path="/sumitomo/FC7LS" element={<Sumitomoproductnine />} />
            <Route path="/sumitomo/SFCS" element={<Sumitomoproductten />} />
            <Route path="/sumitomo/FC6S" element={<Sumitomoproducteleven />} />
            <Route path="/sumitomoproducttwelve" element={<Sumitomoproducttwelve />} />
            <Route path="/deviser/AE3100A" element={<Deviserproductone />} />
            <Route path="/deviser/AE1001" element={<Deviserproducttwo />} />
            <Route path="/deviser/AE3100DM" element={<Deviserproductthree />} />
            <Route path="/deviser/AE3100Live" element={<Deviserproductfour />} />
            <Route path="/deviser/AE210" element={<Deviserproductfive />} />
            <Route path="/deviser/EP310" element={<Deviserproductsix />} />
            <Route path="/deviser/LS310" element={<Deviserproductseven />} />
            <Route path="/deviser/EP710" element={<Deviserproducteight />} />
            <Route path="/deviser/VF10" element={<Deviserproductnine />} />

            <Route path="/optronix-pon/OP-100P16G" element={<Optronixponproductone />} />
            <Route path="/optronix-pon/OP100P8G" element={<Optronixponproducttwo />} />
            <Route path="/optronix-pon/OP100P8" element={<Optronixponproductfour />} />
            <Route path="/optronix-pon/OP100P4" element={<Optronixponproductfive />} />
            <Route path="/optronix-pon/OP100P4G" element={<Optronixponproductthree />} />

            <Route path="/gallery" element={<GalleryPage />} />
            <Route path="/optronix-pon/OP841GWVDGB" element={<Optronixponproducteight />} />
            <Route path="/optronix-pon/OP821GWVDGB" element={<Optronixponproductnine />} />
            <Route path="/optronix-pon/OP821GWVD" element={<Optronixponproductten />} />
            <Route path="/optronix-pon/OP821GWV" element={<Optronixponproducteleven />} />
            <Route path="/optronix-pon/OP801GW" element={<Optronixponproducttwelve />} />
            <Route path="/optronix-pon/OP101X" element={<Optronixponproductthirteen />} />
            <Route path="/optronix-pon/OP801GWV" element={<Optronixponproductthirteen />} />
            <Route path="/optronix-fiber/optronix-flat-cable" element={<Optronixfiberproductone />} />
            <Route path="/optronix-fiber/optronix-drop-cable" element={<Optronixfiberproducttwo />} />
            <Route path="/optronix-fiber/optronix-neo" element={<Optronixfiberproductthree />} />
            <Route path="/optronix-fiber/optronix-gold" element={<Optronixfiberproductfour />} />
            <Route path="/optronix-fiber/optronix-platinum" element={<Optronixfiberproductfive />} />

            {/* 
            <Route path="/optronixfiberproductseven" element={<Optronixfiberproductseven />} />
            <Route path="/optronixfiberproducteight" element={<Optronixfiberproducteight />} />
            <Route path="/optronixfiberproductnine" element={<Optronixfiberproductnine />} />
            <Route path="/optronixfiberproductten" element={<Optronixfiberproductten />} />
            <Route path="/optronixfiberproducteleven" element={<Optronixfiberproducteleven />} />
            <Route path="/optronixfiberproducttwelve" element={<Optronixfiberproducttwelve />} />
            <Route path="/optronixfiberproductthirteen" element={<Optronixfiberproductthirteen />} />
*/}
            <Route path="/optronixedfa" element={<Optronixedfa />} />
            <Route path="/optronix-edfa/CE0416M" element={<Optronixedfaproductone />} />
            <Route path="/optronix-edfa/CE0419M" element={<Optronixedfaproducttwo />} />
            <Route path="/optronix-edfa/CE0819M" element={<Optronixedfaproductthree />} />
            <Route path="/optronix-edfa/CE1619M" element={<Optronixedfaproductfour />} />
            <Route path="/optronix-edfa/PE0819M" element={<Optronixedfaproductfive />} />
            <Route path="/optronix-edfa/PE1619M" element={<Optronixedfaproductsix />} />
            <Route path="/optronix-edfa/PE3219M" element={<Optronixedfaproductseven />} />
            <Route path="/optronix-edfa/PE0819M-OSW" element={<Optronixedfaproducteight />} />
            <Route path="/optronix-edfa/PE1619M-OSW" element={<Optronixedfaproductnine />} />
            <Route path="/optronix-edfa/PE3219M-OSW" element={<Optronixedfaproductten />} />
            <Route path="/optronix-edfa/CE0416M-OSW" element={<Optronixedfaproducteleven />} />
            <Route path="/optronix-edfa/CE0419M-OSW" element={<Optronixedfaproducttwelve />} />
            <Route path="/optronix-edfa/CE0819M-OSW" element={<Optronixedfaproductthirteen />} />
            <Route path="/optronix-edfa/CE1619M-OSW" element={<Optronixedfaproductfourteen />} />

            <Route path="/gallery/branch/:id" element={<BranchGalleryPage />} />

            <Route path="/partner" element={<Partner />} />
            <Route path="/educationalpage" element={<Educationalpage />} />
            <Route path="/landingabout" element={<Landingabout />} />
            <Route path='/ofcpage' element={<Ofcpage />} />
            <Route path="/mi" element={<SmtShowcase />} />
            <Route path="/surface-mounting" element={<SurfaceMountingPage />} />
            <Route path="/tutorials" element={<TutorialsPage />} />
            <Route path="/become-a-distributor" element={<DistributorPage />} />
            <Route path="*" element={<NotFoundPage />} />
          </Routes>
        </Suspense>
      </main>
      <Footer />
    </Router>
  );
}

export default App;

