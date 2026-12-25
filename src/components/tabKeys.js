export function tabKeys(event) {
  const tabs = [...event.currentTarget.querySelectorAll('[role="tab"]')];
  const i = tabs.indexOf(event.target);
  const target = { Home: 0, End: tabs.length-1, ArrowLeft: (i+tabs.length-1)%tabs.length, ArrowRight: (i+1)%tabs.length }[event.key];
  if (i < 0 || target == null) return;
  event.preventDefault();
  tabs[target].focus();
  tabs[target].click();
}
