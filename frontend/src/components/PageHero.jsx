import { Link } from 'react-router-dom';

export default function PageHero({
  eyebrow,
  title,
  titleAccent,
  description,
  backgroundImage,
  backgroundPosition = 'center',
  overlayClass = 'bg-gradient-to-br from-sky-900/80 via-sky-800/75 to-slate-900/80',
  actions = [],
  top,
  rightImage,
  rightImageAlt = '',
  rightBadge,
  rightTitle,
  rightDescription,
  rightCtaLabel,
  rightCtaTo,
  rightCtaHref,
  onRightCtaClick,
}) {
  const ActionTag = (action) => (action.href ? 'a' : Link);
  const actionProps = (action) =>
    action.href
      ? { href: action.href, onClick: action.onClick }
      : { to: action.to || '#', onClick: action.onClick };

  const RightCtaTag = rightCtaHref ? 'a' : rightCtaTo ? Link : 'button';
  const rightCtaProps = rightCtaHref
    ? { href: rightCtaHref }
    : rightCtaTo
      ? { to: rightCtaTo }
      : { type: 'button', onClick: onRightCtaClick };

  return (
    <section className="relative overflow-hidden text-white">
      <div className="absolute inset-0 bg-slate-900" />
      <div
        className="absolute inset-0 bg-cover transition-opacity duration-700"
        style={{ backgroundImage: `url('${backgroundImage}')`, backgroundPosition }}
        aria-hidden="true"
      />
      <div className={`absolute inset-0 ${overlayClass}`} aria-hidden="true" />
      <div className="absolute inset-0 bg-[radial-gradient(circle_at_20%_20%,rgba(255,255,255,0.12),transparent_45%)]" aria-hidden="true" />

      <div className="relative max-w-7xl mx-auto px-4 py-20 md:py-28">
        {top ? <div className="mb-6">{top}</div> : null}
        <div className="grid lg:grid-cols-2 gap-10 items-center">
          <div>
            {eyebrow && (
              <div className="inline-flex items-center text-xs font-bold text-sky-200 tracking-widest mb-4 uppercase bg-white/10 border border-white/15 rounded-full px-3 py-1">
                {eyebrow}
              </div>
            )}
            <h1 className="text-4xl md:text-5xl font-bold leading-tight mb-6 drop-shadow-lg">
              {title}
              {titleAccent ? (
                <>
                  <br className="hidden md:inline" />
                  <span className="text-sky-200"> {titleAccent}</span>
                </>
              ) : null}
            </h1>
            {description && (
              <p className="text-lg text-sky-50/95 mb-8 max-w-2xl drop-shadow-md">{description}</p>
            )}
            {actions.length > 0 && (
              <div className="flex flex-wrap gap-3">
                {actions.map((action, i) => {
                  const Tag = ActionTag(action);
                  const variant = action.variant || (i === 0 ? 'primary' : 'secondary');
                  const base =
                    'inline-flex items-center gap-2 px-6 py-3 rounded-lg font-semibold transition shadow-lg';
                  const styles =
                    variant === 'primary'
                      ? 'bg-white text-sky-700 hover:bg-sky-50'
                      : variant === 'green'
                        ? 'bg-emerald-500 text-white hover:bg-emerald-600'
                        : 'border-2 border-white text-white hover:bg-white hover:text-sky-700';
                  return (
                    <Tag key={`${action.label}-${i}`} {...actionProps(action)} className={`${base} ${styles}`}>
                      {action.icon ? <action.icon className="w-5 h-5" /> : null}
                      {action.label}
                      {action.trailingIcon ? <action.trailingIcon className="w-5 h-5" /> : null}
                    </Tag>
                  );
                })}
              </div>
            )}
          </div>

          {(rightImage || rightTitle) && (
            <div className="lg:justify-self-end w-full max-w-xl">
              <div className="relative rounded-2xl overflow-hidden border border-white/20 shadow-2xl bg-white/10 backdrop-blur-sm">
                {rightImage && (
                  <div className="relative h-64 sm:h-72 md:h-80">
                    <img
                      src={rightImage}
                      alt={rightImageAlt}
                      className="absolute inset-0 w-full h-full object-cover"
                      loading="eager"
                    />
                    <div className="absolute inset-0 bg-gradient-to-t from-slate-950/85 via-slate-900/25 to-transparent" />
                    {(rightBadge || rightTitle || rightDescription || rightCtaLabel) && (
                      <div className="absolute inset-x-0 bottom-0 p-5 sm:p-6">
                        {rightBadge && (
                          <div className="inline-flex items-center text-[11px] font-bold tracking-widest uppercase text-sky-100 bg-sky-600/70 border border-sky-300/30 rounded-full px-2.5 py-1 mb-3">
                            {rightBadge}
                          </div>
                        )}
                        {rightTitle && (
                          <h2 className="text-xl sm:text-2xl font-bold text-white mb-2 drop-shadow">
                            {rightTitle}
                          </h2>
                        )}
                        {rightDescription && (
                          <p className="text-sm text-sky-50/90 mb-4 max-w-md">{rightDescription}</p>
                        )}
                        {rightCtaLabel && (rightCtaTo || rightCtaHref || onRightCtaClick) && (
                          <RightCtaTag
                            {...rightCtaProps}
                            className="inline-flex items-center gap-2 bg-white text-sky-700 px-4 py-2.5 rounded-lg text-sm font-semibold hover:bg-sky-50 transition"
                          >
                            {rightCtaLabel}
                            <span aria-hidden="true">→</span>
                          </RightCtaTag>
                        )}
                      </div>
                    )}
                  </div>
                )}
              </div>
            </div>
          )}
        </div>
      </div>
    </section>
  );
}
