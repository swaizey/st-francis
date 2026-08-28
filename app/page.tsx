import Image from "next/image";
import Hero from './components/Hero'
import ParishHighlights from './components/ParishHighlights'
import Activities from './components/Activities'
import SaintQuotes from './components/SaintQuotes'
import PastoralTeam from './components/PastoralTeam'
import Footer from './components/Footer'
export default function Home() {
  return (
   <div>
    <Hero/>
    <ParishHighlights/>
    <Activities/>
    <SaintQuotes/>
    <PastoralTeam/>
    <Footer/>
   </div>
  );
}
