import { Link } from 'react-router';
import Logo from '../components/Logo';
import { LEGAL_CONTENT } from '../data/legal';
import { VIEW_PATHS } from '../routes';

type AppFooterProps = {
  onOpenLegal: (type: 'tos' | 'privacy') => void;
};

const linkCls = 'inline-flex min-h-11 items-center text-white/80 hover:text-sun';

export function AppFooter({ onOpenLegal }: AppFooterProps) {
  return (
    <footer className="border-t-[3px] border-ink bg-ink text-white">
      <div className="mx-auto grid max-w-7xl gap-10 px-4 py-14 sm:px-6 md:grid-cols-4 lg:px-8">
        <div className="space-y-4">
          <Logo light />
          <p className="max-w-xs text-sm text-white/80">
            Practice real conversations with an AI partner, earn XP, and watch Poly grow with you.
          </p>
        </div>

        <div>
          <h2 className="mb-3 font-pixel text-sm uppercase text-sun">Play</h2>
          <ul>
            <li><Link to={VIEW_PATHS['practice-tests']} className={linkCls}>Missions</Link></li>
            <li><Link to={VIEW_PATHS.explorer} className={linkCls}>Explorer</Link></li>
            <li><Link to={VIEW_PATHS.vocabulary} className={linkCls}>Vocabulary</Link></li>
          </ul>
        </div>

        <div>
          <h2 className="mb-3 font-pixel text-sm uppercase text-sun">PolyGo</h2>
          <ul>
            <li><Link to={VIEW_PATHS.pricing} className={linkCls}>Pricing</Link></li>
            <li><Link to={VIEW_PATHS.about} className={linkCls}>About</Link></li>
            <li><Link to={VIEW_PATHS.contact} className={linkCls}>Contact</Link></li>
          </ul>
        </div>

        <div>
          <h2 className="mb-3 font-pixel text-sm uppercase text-sun">Legal</h2>
          <ul>
            <li><button type="button" onClick={() => onOpenLegal('privacy')} className={linkCls}>Privacy</button></li>
            <li><button type="button" onClick={() => onOpenLegal('tos')} className={linkCls}>Terms</button></li>
            <li>
              <button
                type="button"
                onClick={() => window.dispatchEvent(new CustomEvent('openCookieSettings'))}
                className={linkCls}
              >
                Cookie settings
              </button>
            </li>
          </ul>
        </div>
      </div>
      <div className="border-t border-white/20">
        <div className="mx-auto flex max-w-7xl flex-col gap-1 px-4 py-6 text-sm text-white/70 sm:flex-row sm:justify-between sm:px-6 lg:px-8">
          <p>© {new Date().getFullYear()} PolyGo</p>
          <p>
            {LEGAL_CONTENT.footer.org} ·{' '}
            <a href={`mailto:${LEGAL_CONTENT.footer.email}`} className="underline hover:text-sun">
              {LEGAL_CONTENT.footer.email}
            </a>
          </p>
        </div>
      </div>
    </footer>
  );
}
