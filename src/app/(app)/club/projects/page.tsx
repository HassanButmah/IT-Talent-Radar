"use client";

import { useEffect, useState } from "react";
import { motion } from "framer-motion";
import { Search, Github, ExternalLink } from "lucide-react";
import { PageHeader } from "@/components/shared/page-header";
import {
  Card,
  CardContent,
  CardHeader,
  CardTitle,
  CardDescription,
} from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar";
import { LoadingSpinner } from "@/components/shared/loading-spinner";
import { getInitials } from "@/lib/utils";

interface Project {
  images?: string[];
  id: string;
  title: string;
  description: string;
  technologies: string[];
  githubUrl: string | null;
  demoUrl: string | null;
  owner: { fullName: string; profileImage: string | null };
  score?: number;
}

export default function ProjectGalleryPage() {
  const [projects, setProjects] = useState<Project[]>([]);
  const [query, setQuery] = useState("");
  const [failed, setFailed] = useState(false);
  const [loading, setLoading] = useState(true);

  const loadProjects = (q?: string) => {
    setFailed(false);
    setLoading(true);
    const url = q
      ? `/api/search/projects?q=${encodeURIComponent(q)}`
      : "/api/projects";
    fetch(url)
      .then((r) => r.json())
      .then((data) => {
        if (data.success) setProjects(data.data);
        else setFailed(true);
      })
      .catch(() => setFailed(true))
      .finally(() => setLoading(false));
  };

  useEffect(() => {
    loadProjects();
  }, []);

  return (
    <div>
      <PageHeader
        title="Project Gallery"
        description="Explore all club projects indexed in ChromaDB"
      />

      <div className="relative mb-6 max-w-lg">
        <Search className="absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-muted-foreground" />
        <Input
          placeholder="Search projects semantically..."
          className="pl-10"
          value={query}
          onChange={(e) => setQuery(e.target.value)}
          onKeyDown={(e) => e.key === "Enter" && loadProjects(query)}
        />
      </div>

      {failed ? (
        <Button onClick={() => loadProjects(query)}>إعادة المحاولة</Button>
      ) : loading ? (
        <LoadingSpinner />
      ) : (
        <div className="grid gap-6 md:grid-cols-2 lg:grid-cols-3">
          {projects.map((project, i) => (
            <motion.div
              key={project.id}
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: i * 0.05 }}
            >
              <Card className="h-full transition-all hover:shadow-lg hover:-translate-y-1">
                {project.images?.[0] && (
                  <div
                    className="aspect-video bg-center bg-cover rounded-t-2xl"
                    role="img"
                    aria-label={project.title}
                    style={{
                      backgroundImage:
                        "url(" + JSON.stringify(project.images[0]) + ")",
                    }}
                  />
                )}
                <CardHeader>
                  <div className="flex items-center gap-2">
                    <Avatar className="h-6 w-6">
                      <AvatarImage
                        src={project.owner.profileImage || undefined}
                      />
                      <AvatarFallback className="text-[10px]">
                        {getInitials(project.owner.fullName)}
                      </AvatarFallback>
                    </Avatar>
                    <span className="text-xs text-muted-foreground">
                      {project.owner.fullName}
                    </span>
                  </div>
                  <CardTitle className="text-lg">{project.title}</CardTitle>
                  <CardDescription className="line-clamp-3">
                    {project.description}
                  </CardDescription>
                </CardHeader>
                <CardContent>
                  <div className="mb-4 flex flex-wrap gap-1">
                    {project.technologies.map((tech) => (
                      <Badge key={tech} variant="secondary" className="text-xs">
                        {tech}
                      </Badge>
                    ))}
                  </div>
                  <div className="flex gap-2">
                    {project.githubUrl && (
                      <a
                        href={project.githubUrl}
                        target="_blank"
                        rel="noopener noreferrer"
                      >
                        <Button variant="outline" size="sm">
                          <Github className="mr-1 h-3 w-3" /> Code
                        </Button>
                      </a>
                    )}
                    {project.demoUrl && (
                      <a
                        href={project.demoUrl}
                        target="_blank"
                        rel="noopener noreferrer"
                      >
                        <Button variant="outline" size="sm">
                          <ExternalLink className="mr-1 h-3 w-3" /> Demo
                        </Button>
                      </a>
                    )}
                  </div>
                </CardContent>
              </Card>
            </motion.div>
          ))}
        </div>
      )}
    </div>
  );
}
