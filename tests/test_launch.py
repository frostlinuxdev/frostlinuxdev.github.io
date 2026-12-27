import re
import unittest
from pathlib import Path

ROOT = Path(__file__).resolve().parents[1]
GUIDES = ROOT / 'src/content/docs/guides'

class LaunchContent(unittest.TestCase):
    def test_no_editorial_instructions_or_empty_sections(self):
        for p in GUIDES.rglob('*'):
            if p.suffix not in ('.md', '.mdx'):
                continue
            text = p.read_text()
            self.assertNotIn('Write this section from the video', text, str(p))
            sections = re.split(r'(?m)^(## .*)$', text.split('---', 2)[-1])
            for i in range(1, len(sections), 2):
                content = re.sub(r'<!--.*?-->', '', sections[i+1], flags=re.S).strip()
                self.assertTrue(content, f'{p}: {sections[i]} is empty')

    def test_unfinished_guides_are_not_indexed_or_searched(self):
        for p in GUIDES.rglob('*'):
            if p.suffix in ('.md', '.mdx'):
                text = p.read_text()
                if 'wip: true' in text:
                    # A forward has to stay readable for search engines, or they never follow it.
                    if re.search(r'(?m)^forward: ', text.split('---', 2)[1]):
                        self.assertNotIn('noindex: true', text, str(p))
                    else:
                        self.assertIn('noindex: true', text, str(p))
                    self.assertIn('pagefind: false', text, str(p))

    def test_no_stale_guarantees_or_beta_labels(self):
        for p in (ROOT / 'src').rglob('*'):
            if p.suffix in ('.md', '.mdx', '.astro'):
                text = p.read_text()
                for stale in ('Nadare (beta)', 'Nadare beta', 'Verified** Verified', 'manual guide below always works', 'delete the game\'s `compatdata`'):
                    self.assertNotIn(stale, text, str(p))

    def test_czn_gear_lever_link(self):
        text = (GUIDES / 'chaos-zero-nightmare/index.mdx').read_text()
        self.assertNotIn('/nadare/#get-started', text)

if __name__ == '__main__':
    unittest.main()
