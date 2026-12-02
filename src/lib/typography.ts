/**
 * Frontmatter strings bypass the Markdown pipeline, so SmartyPants never sees
 * them: a one_liner reads `"ports"` with straight quotes while the body text
 * two lines below reads “ports”. This applies the same curly-quote and dash
 * treatment so card and hero text matches the prose around it.
 */
export function smartQuotes(input: string): string {
  return input
    // Opening double quote: start of string or after whitespace/open bracket.
    .replace(/(^|[\s([{<—–-])"/g, '$1“')
    .replace(/"/g, '”')
    // Same for singles, leaving apostrophes inside words alone.
    .replace(/(^|[\s([{<—–-])'/g, '$1‘')
    .replace(/'/g, '’');
}
