import { useMemo, useState } from "react";
import DOMPurify from "dompurify";
import { NAME, PAGE_SIZE } from "../constants";
import {
  activeProjectsQueryOptions,
  currentProjectQueryOptions,
  featuredProjectsQueryOptions,
} from "../api/queries";
import { useQuery } from "@tanstack/react-query";

function formatAttributionHtml(rawHtml: string | null) {
  if (!rawHtml) return "";

  const clean = DOMPurify.sanitize(rawHtml, {
    ADD_ATTR: ["target", "rel"],
  });

  if (typeof window !== "undefined" && window.DOMParser) {
    const doc = new DOMParser().parseFromString(clean, "text/html");
    doc.querySelectorAll("a").forEach((anchor) => {
      anchor.setAttribute("target", "_blank");

      const existingRel = (anchor.getAttribute("rel") || "").split(/\s+/).filter(Boolean);
      const mergedRel = Array.from(new Set([...existingRel, "noopener", "noreferrer"]));
      anchor.setAttribute("rel", mergedRel.join(" "));
    });
    return doc.body.innerHTML;
  }

  return clean;
}
const CURRENT_YEAR = new Date().getFullYear();

export default function Footer({ currentPage }: { currentPage: number }) {
  const [isOpen, setIsOpen] = useState(false);

  const { data: projectPage } = useQuery(activeProjectsQueryOptions(currentPage, PAGE_SIZE));
  const { data: currentProject } = useQuery(currentProjectQueryOptions());
  const { data: featuredProjects } = useQuery(featuredProjectsQueryOptions());

  const credits = useMemo(() => {
    const allProjects = [
      ...(currentProject ? [currentProject] : []),
      ...(featuredProjects ?? []),
      ...(projectPage?.content ?? []),
    ];

    const uniqueProjects = Array.from(
      new Map(allProjects.map((project) => [project.id, project])).values(),
    );

    return uniqueProjects
      .filter((project) => project.photoAttribution != null)
      .map((project) =>
        formatAttributionHtml(
          `${project.title ?? project.name} Image: ${project.photoAttribution}`,
        ),
      );
  }, [projectPage, currentProject, featuredProjects]);

  return (
    <footer className="mt-12 w-full border-t border-slate-300 bg-white text-slate-900">
      <div className="mx-auto max-w-4xl px-6 py-5">
        <div className="flex flex-wrap items-center justify-between gap-3">
          {/* Copyright */}
          <p className="text-sm font-medium text-slate-700">
            © {CURRENT_YEAR} {NAME}
          </p>

          {/* Attribution Button */}
          {credits && credits.length > 0 && (
            <button
              type="button"
              onClick={() => setIsOpen((prev) => !prev)}
              aria-expanded={isOpen}
              className="inline-flex cursor-pointer items-center gap-1.5 rounded-full border border-slate-300 bg-slate-50 px-3 py-1 text-xs font-medium text-slate-700 transition-colors hover:border-slate-800 hover:text-slate-900"
            >
              <span>Image Attributions ({credits.length})</span>
              <svg
                className={`h-3.5 w-3.5 transition-transform duration-200 ${
                  isOpen ? "rotate-180" : ""
                }`}
                fill="none"
                viewBox="0 0 24 24"
                stroke="currentColor"
                strokeWidth={2}
              >
                <path strokeLinecap="round" strokeLinejoin="round" d="M19 9l-7 7-7-7" />
              </svg>
            </button>
          )}
        </div>

        {/* Attribution Panel */}
        {isOpen && credits && credits.length > 0 && (
          <ul className="mt-4 list-disc space-y-1.5 rounded-xl border border-slate-200 bg-slate-50/70 py-3 pr-4 pl-8 text-xs leading-relaxed text-slate-600">
            {credits.map((html, index) => {
              return (
                <li
                  key={index}
                  className="wrap-break-word [&_a]:font-medium [&_a]:text-slate-900 [&_a]:underline [&_a]:underline-offset-2 hover:[&_a]:text-sky-600"
                  dangerouslySetInnerHTML={{ __html: html }}
                />
              );
            })}
          </ul>
        )}
      </div>
    </footer>
  );
}
