import { FiGithub, FiLinkedin, FiMail } from 'react-icons/fi';
import { useWorkWithMeData } from './useWorkWithMeData';
import Reveal from './Reveal';

export default function WorkWithMeFooter() {
  const { data } = useWorkWithMeData();
  const { footer } = data;

  const socials = [
    { href: 'https://github.com/emre-tiryaki', label: 'GitHub', Icon: FiGithub, external: true },
    { href: 'https://www.linkedin.com/in/emre-tiryaki-7448b6290', label: 'LinkedIn', Icon: FiLinkedin, external: true },
    { href: `mailto:${data.cta.email}`, label: footer.emailLabel, Icon: FiMail },
  ];

  return (
    <footer className="py-12 bg-(--pwm-surface)">
      <Reveal className="pwm-container" y={16}>
        <div className="pb-8 border-b border-slate-200">
          <div className="flex items-center gap-2">
            <span className="font-semibold text-slate-900">{footer.brand}</span>
            <span className="text-slate-300">·</span>
            <span className="text-sm text-slate-500">{footer.title}</span>
          </div>
          <p className="text-sm text-slate-500 mt-1 max-w-md">{footer.tagline}</p>
        </div>

        <div className="pt-6 flex flex-col-reverse sm:flex-row items-start sm:items-center justify-between gap-4 text-sm text-slate-500">
          <div>© {new Date().getFullYear()} {footer.brand}. {footer.copyright}</div>
          <div className="flex items-center gap-6">
            {socials.map((social) => {
              const { href, label, Icon, external } = social;
              return (
                <a
                  key={label}
                  href={href}
                  {...(external ? { target: '_blank', rel: 'noopener noreferrer' } : {})}
                  className="pwm-footer-link flex items-center gap-2 hover:text-slate-900 transition-colors"
                >
                  <Icon size={15} />
                  <span>{label}</span>
                </a>
              );
            })}
          </div>
        </div>
      </Reveal>
    </footer>
  );
}
