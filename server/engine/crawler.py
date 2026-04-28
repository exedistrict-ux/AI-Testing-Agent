import asyncio
from playwright.async_api import async_playwright
import logging

logger = logging.getLogger(__name__)

class AICrawler:
    def __init__(self):
        self.browser = None
        self.context = None
        self.page = None

    async def start(self):
        self.playwright = await async_playwright().start()
        self.browser = await self.playwright.chromium.launch(headless=True)
        self.context = await self.browser.new_context(
            viewport={'width': 1280, 'height': 720}
        )
        self.page = await self.context.new_page()

    async def stop(self):
        if self.browser:
            await self.browser.close()
        if self.playwright:
            await self.playwright.stop()

    async def get_pov(self):
        """Returns a base64 encoded screenshot of the current page."""
        if self.page:
            import base64
            screenshot = await self.page.screenshot(type="jpeg", quality=50)
            return base64.b64encode(screenshot).decode('utf-8')
        return None

    async def crawl(self, url: str):
        logger.info(f"Crawling: {url}")
        try:
            response = await self.page.goto(url, wait_until="networkidle", timeout=60000)
            title = await self.page.title()
            content = await self.page.content()
            headers = response.headers
            cookies = await self.context.cookies()
            
            # Capture PNG Screenshot (ISSUE 3)
            screenshot = await self.page.screenshot(type="png", full_page=False)
            import base64
            screenshot_b64 = base64.b64encode(screenshot).decode('utf-8')

            # Extract Links
            links = await self.page.evaluate("""
                () => Array.from(document.querySelectorAll('a')).map(a => a.href)
            """)
            
            return {
                "url": url,
                "title": title,
                "links": links,
                "content": content,
                "headers": headers,
                "cookies": cookies,
                "screenshot": screenshot_b64
            }
        except Exception as e:
            logger.error(f"Error crawling {url}: {e}")
            return {"error": str(e)}

if __name__ == "__main__":
    async def main():
        crawler = AICrawler()
        await crawler.start()
        result = await crawler.crawl("https://example.com")
        print(result)
        await crawler.stop()
    
    asyncio.run(main())
