from playwright.sync_api import Page, expect


class StorefrontPage:
    def __init__(self, page: Page, base_url: str = "http://localhost:8000/app/"):
        self.page = page
        self.base_url = base_url

        # Header / Navigation
        self.tab_catalog = page.get_by_test_id("tab-catalog")
        self.tab_orders = page.get_by_test_id("tab-orders")
        self.open_cart_btn = page.get_by_test_id("open-cart-btn")
        self.cart_count = page.get_by_test_id("cart-count")
        self.order_count = page.get_by_test_id("order-count")

        # Catalog & Filters
        self.catalog_view = page.get_by_test_id("catalog-view")
        self.search_input = page.get_by_test_id("search-input")
        self.category_filter = page.get_by_test_id("category-filter")
        self.empty_catalog = page.get_by_test_id("empty-catalog")

        # Cart Drawer
        self.cart_drawer = page.get_by_test_id("cart-drawer")
        self.close_cart_btn = page.get_by_test_id("close-cart-btn")
        self.empty_cart = page.get_by_test_id("empty-cart")
        self.promo_input = page.get_by_test_id("promo-input")
        self.apply_promo_btn = page.get_by_test_id("apply-promo-btn")
        self.promo_message = page.get_by_test_id("promo-message")
        self.cart_subtotal = page.get_by_test_id("cart-subtotal")
        self.cart_discount = page.get_by_test_id("cart-discount")
        self.cart_total = page.get_by_test_id("cart-total")

        # Checkout Form
        self.buyer_email = page.get_by_test_id("buyer-email")
        self.outcome_select = page.get_by_test_id("outcome-select")
        self.checkout_btn = page.get_by_test_id("checkout-btn")
        self.checkout_feedback = page.get_by_test_id("checkout-feedback")

        # Orders View
        self.orders_view = page.get_by_test_id("orders-view")
        self.orders_list = page.get_by_test_id("orders-list")
        self.empty_orders = page.get_by_test_id("empty-orders")
        self.clear_history_btn = page.get_by_test_id("clear-history-btn")

    def open(self):
        self.page.goto(self.base_url)
        expect(self.catalog_view).to_be_visible()

    def clear_storage(self):
        self.page.goto(self.base_url)
        self.page.evaluate("() => localStorage.clear()")
        self.page.reload()

    def add_card_to_cart(self, card_id: str):
        self.page.get_by_test_id(f"add-{card_id}").click()
        expect(self.cart_drawer).to_be_visible()

    def set_card_qty(self, card_id: str, qty: int):
        qty_input = self.page.get_by_test_id(f"qty-{card_id}")
        qty_input.fill(str(qty))
        qty_input.dispatch_event("change")

    def remove_card(self, card_id: str):
        self.page.get_by_test_id(f"remove-{card_id}").click()

    def apply_promo(self, code: str):
        self.promo_input.fill(code)
        self.apply_promo_btn.click()

    def submit_checkout(self, email: str, outcome: str = "approved"):
        self.buyer_email.fill(email)
        self.outcome_select.select_option(outcome)
        self.checkout_btn.click()
