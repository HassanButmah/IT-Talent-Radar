import { Badge } from "@/components/ui/badge";
import { skillLevelColor, skillLevelLabel } from "@/lib/utils";
import { cn } from "@/lib/utils";

interface SkillBadgeProps {
  name: string;
  level?: string;
}

export function SkillBadge({ name, level }: SkillBadgeProps) {
  return (
    <Badge variant="outline" className="gap-1">
      {name}
      {level && (
        <span className={cn("ml-1 rounded px-1.5 py-0.5 text-[10px]", skillLevelColor(level))}>
          {skillLevelLabel(level)}
        </span>
      )}
    </Badge>
  );
}
