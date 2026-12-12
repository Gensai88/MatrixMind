export default function PageIntro({ page, description }) {
  const Icon = page.icon;
  return <header className={'page-intro tone-' + (page.tone || 'violet')}><span className="icon-tile"><Icon /></span>
    <div><h1>{page.title}</h1><p>{description}</p></div></header>;
}
