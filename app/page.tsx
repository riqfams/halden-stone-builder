import Header from "@/components/Header";
import Hero from "@/components/Hero";
import Story from "@/components/Story";
import Projects from "@/components/Projects";
import Numbers from "@/components/Numbers";
import Contact from "@/components/Contact";
import SiteFooter from "@/components/SiteFooter";
import HomeScrollRestore from "@/components/HomeScrollRestore";

export default function Page() {
  return (
    <>
      <Header />
      <main>
        <Hero />
        <Story />
        <Projects />
        <Numbers />
        <Contact />
      </main>
      <SiteFooter />
      {/* Must stay last: its layout effect runs after the section hooks. */}
      <HomeScrollRestore />
    </>
  );
}
