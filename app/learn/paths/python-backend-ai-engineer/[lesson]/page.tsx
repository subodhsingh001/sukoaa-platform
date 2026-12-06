import {notFound} from 'next/navigation';
import {SiteFrame, Crumbs} from '@/components/marketing/SiteFrame';
import {StructuredData} from '@/components/marketing/StructuredData';
import {breadcrumbs, pageMetadata} from '@/lib/marketing/site';
import {getPathLesson, pathLessonData, pathLessonHref} from '@/lib/learning-path/lessons';
import {learningPath, stages} from '@/lib/learning-path/path';
import {PathBanner} from '@/components/learning-path/PathBanner';
import {PathLessonView} from '@/components/learning-path/PathLessonView';

export const dynamicParams = false;
export function generateStaticParams() {
  return pathLessonData.map(({id}) => ({lesson: id}));
}
export async function generateMetadata({params}: {params: Promise<{lesson: string}>}) {
  const {lesson: id} = await params;
  const lesson = getPathLesson(id);
  return lesson ? pageMetadata(lesson.seoTitle + ' | Backend Path', lesson.description, pathLessonHref(id)) : {};
}
export default async function PathLessonPage({params}: {params: Promise<{lesson: string}>}) {
  const {lesson: id} = await params;
  const lesson = getPathLesson(id);
  if (!lesson) notFound();
  const stage = stages.find(item => item.id === lesson.stageId);
  const crumbs = breadcrumbs([
    {name: 'Home', path: '/'},
    {name: learningPath.title, path: learningPath.href},
    {name: lesson.title, path: pathLessonHref(id)},
  ]);
  return (
    <SiteFrame>
      <Crumbs name={lesson.title} parent={{label: 'Python backend and AI path', href: learningPath.href}} />
      <PathBanner course="path" id={id} />
      {crumbs && <StructuredData data={crumbs} />}
      <PathLessonView lesson={lesson} stageTitle={stage ? stage.title : learningPath.title} />
    </SiteFrame>
  );
}
