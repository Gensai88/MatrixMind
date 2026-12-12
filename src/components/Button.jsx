export default function Button({ icon: Icon, primary = false, children, ...props }) {
  return <button type="button" className={'button' + (primary ? ' primary' : '')} {...props}>
    {Icon && <Icon size={16} />}{children}
  </button>;
}
