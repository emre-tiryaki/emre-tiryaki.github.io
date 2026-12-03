import { THEME_COLORS } from '../../theme';
import { isSafeAvatar } from '../../lib/guestbook';

const { accent } = THEME_COLORS;

/**
 * Yorum avatarı: güvenli data URL yoksa yedek avatar, o da yoksa baş harf.
 * `style` her ikisine, `imgStyle` yalnızca <img>'e, `letterStyle` yalnızca baş harfe uygulanır.
 * `imgSize` <img> width/height niteliğidir (CSS boyutu `style`'dan gelir).
 */
export default function CommentAvatar({ avatar, fallback, name, imgSize, style, imgStyle, letterStyle }) {
  const src = isSafeAvatar(avatar) ? avatar : fallback;
  return src ? (
    <img
      src={src}
      alt=""
      width={imgSize}
      height={imgSize}
      loading="lazy"
      decoding="async"
      style={{ ...style, borderRadius: '50%', objectFit: 'cover', flexShrink: 0, ...imgStyle }}
    />
  ) : (
    <span
      aria-hidden="true"
      style={{
        ...style,
        borderRadius: '50%',
        flexShrink: 0,
        display: 'flex',
        alignItems: 'center',
        justifyContent: 'center',
        background: accent.a15,
        color: accent.light,
        fontWeight: 700,
        ...letterStyle,
      }}
    >
      {name.trim().charAt(0).toUpperCase()}
    </span>
  );
}
