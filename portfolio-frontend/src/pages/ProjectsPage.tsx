import { useState } from "react";
import CurrentProject from "../components/CurrentProject";
import FeaturedProject from "../components/FeaturedWork";
import Footer from "../components/Footer";
import ProjectsList from "../components/ProjectsList";

function ProjectsPage() {
  const [currentPage, setCurrentPage] = useState(0);
  return (
    <>
      <CurrentProject />
      <div className="my-5"></div>
      <FeaturedProject />
      <ProjectsList currentPage={currentPage} setCurrentPage={setCurrentPage} />
      <Footer currentPage={currentPage} />
    </>
  );
}
export default ProjectsPage;
