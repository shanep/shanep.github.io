// markdown-it-mathjax3 5 wraps every formula in a <span> with its own <style>.
// Vue drops <style> from a page template, and the wrapper stops VitePress from
// adding tabindex to display formulas, so keep only the formula itself. Its CSS
// is in theme/style.css. VitePress 1.6.4 asks for version 4 of the plugin, which
// pulls in a css-what with open security alerts.
const formula = /<mjx-container [\s\S]*<\/mjx-container>/

export function unwrapMath(md: any) {
  for (const [rule, display] of [['math_inline', false], ['math_block', true]] as const) {
    const render = md.renderer.rules[rule]
    md.renderer.rules[rule] = (...args: any[]) => {
      const html: string = render(...args)
      const found = html.match(formula)?.[0]
      // Fails the build, so a change in the plugin's output can't slip through.
      if (!found) throw new Error(`math: no <mjx-container> in ${rule} output`)
      // A display formula takes focus so it can scroll from the keyboard.
      return display ? found.replace('<mjx-container ', '<mjx-container tabindex="0" ') : found
    }
  }
}
