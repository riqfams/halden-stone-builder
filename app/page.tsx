import Header from "@/components/Header";
import Hero from "@/components/Hero";
import Story from "@/components/Story";
import Projects from "@/components/Projects";
import Numbers from "@/components/Numbers";
import Contact from "@/components/Contact";
import SiteFooter from "@/components/SiteFooter";
import SmoothScroll from "@/components/SmoothScroll";

export default function Page() {
  return (
    <>
      <SmoothScroll />
      <Header />
      <main>
        <Hero />
        <Story />
        <Projects />
        <Numbers />
        <Contact />
      </main>
      <SiteFooter />
    </>
  );
}
