import {isLesson, learningPath, pathLessons, stages} from '@/lib/learning-path/path';
import type {CourseKey} from '@/lib/learning-path/path';
import '@/components/learning-path/learning-path.css';

// Shown near the top of a lesson that belongs to the learning path. Lessons that are not on the path render nothing.
export function PathBanner({course, id}: {course: CourseKey; id: string}) {
  const index = pathLessons.findIndex(item => item.course === course && item.id === id);
  if (index < 0) return null;
  const previous = pathLessons[index - 1];
  const next = pathLessons[index + 1];
  const stageIndex = stages.findIndex(stage => stage.items.some(item => isLesson(item) && item.course === course && item.id === id));
  const stage = stages[stageIndex];
  const inStage = stage.items.filter(isLesson);
  const position = inStage.findIndex(item => item.course === course && item.id === id) + 1;
  return (
    <nav className="lp-banner" aria-label="Learning path">
      <p className="lp-banner-title">
        Part of the <a href={learningPath.href}>{learningPath.title}</a>
        {' · '}
        <a href={learningPath.href + '#' + stage.id}>Stage {stageIndex + 1}: {stage.title}</a>
        {' · '}
        Lesson {position} of {inStage.length} in this stage
      </p>
      <p className="lp-banner-links">
        {previous ? <a href={previous.href}><span>Previous on the path</span> {previous.title}</a> : <span />}
        {next ? <a href={next.href}><span>Next on the path</span> {next.title}</a> : <a href={learningPath.href}><span>End of the lesson list</span> Back to the path</a>}
      </p>
    </nav>
  );
}
