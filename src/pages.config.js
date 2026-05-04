import Home from './pages/Home';
import Fighters from './pages/Fighters';
import Profile from './pages/Profile';
import Challenges from './pages/Challenges';
import Competitions from './pages/Competitions';
import FighterProfile from './pages/FighterProfile';
import Admin from './pages/Admin';
import Dashboard from './pages/Dashboard';
import AIPro from './pages/AIPro';
import CompetitionAnalytics from './pages/CompetitionAnalytics';
import Shop from './pages/Shop';
import Invite from './pages/Invite';
import __Layout from './Layout.jsx';


export const PAGES = {
    "Home": Home,
    "Fighters": Fighters,
    "Profile": Profile,
    "Challenges": Challenges,
    "Competitions": Competitions,
    "FighterProfile": FighterProfile,
    "Admin": Admin,
    "Dashboard": Dashboard,
    "AIPro": AIPro,
    "CompetitionAnalytics": CompetitionAnalytics,
    "Shop": Shop,
    "Invite": Invite,
}

export const pagesConfig = {
    mainPage: "Home",
    Pages: PAGES,
    Layout: __Layout,
};