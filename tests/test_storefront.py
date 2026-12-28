import os
import pytest
from playwright.sync_api import Page, expect
from tests.pages.storefront_page import StorefrontPage

BASE_URL = os.getenv("BASE_URL", "http://localhost:8000/app/")


@pytest.fixture
def store(page: Page) -> StorefrontPage:
    sf = StorefrontPage(page, base_url=BASE_URL)
    sf.clear_storage()
    return sf


def test_search_and_category_filter(store: StorefrontPage):
    store.search_input.fill("Morning")
    expect(store.page.get_by_test_id("card-gc-coffee")).to_be_visible()
    expect(store.page.get_by_test_id("card-gc-flight")).to_be_hidden()

    store.search_input.fill("")
    store.category_filter.select_option("Travel")
    expect(store.page.get_by_test_id("card-gc-flight")).to_be_visible()
    expect(store.page.get_by_test_id("card-gc-hotel")).to_be_visible()
    expect(store.page.get_by_test_id("card-gc-coffee")).to_be_hidden()

    store.search_input.fill("nonexistent-card")
    expect(store.empty_catalog).to_be_visible()


def test_cart_add_update_remove_and_persistence(store: StorefrontPage):
    store.add_card_to_cart("gc-coffee")  # $25
    expect(store.cart_count).to_have_text("1")
    expect(store.cart_subtotal).to_have_text("$25.00")

    store.set_card_qty("gc-coffee", 2)
    expect(store.cart_count).to_have_text("2")
    expect(store.cart_total).to_have_text("$50.00")

    # Verify localStorage persists across page reload
    store.page.reload()
    expect(store.cart_count).to_have_text("2")

    store.open_cart_btn.click()
    store.remove_card("gc-coffee")
    expect(store.empty_cart).to_be_visible()
    expect(store.cart_count).to_have_text("0")


def test_promo_code_validation(store: StorefrontPage):
    store.open_cart_btn.click()
    store.apply_promo("SAVE10")
    expect(store.promo_message).to_contain_text("Add a gift card")

    store.close_cart_btn.click()
    store.add_card_to_cart("gc-flight")  # $100

    store.apply_promo("EXPIRED")
    expect(store.promo_message).to_contain_text("EXPIRED")
    expect(store.cart_discount).to_have_text("-$0.00")

    store.apply_promo("SAVE10")
    expect(store.promo_message).to_contain_text("10% off")
    expect(store.cart_discount).to_have_text("-$10.00")
    expect(store.cart_total).to_have_text("$90.00")


def test_checkout_declined_preserves_cart(store: StorefrontPage):
    store.add_card_to_cart("gc-market")  # $50
    store.submit_checkout("qa@example.com", outcome="declined")
    expect(store.checkout_feedback).to_contain_text("Payment declined")
    expect(store.cart_count).to_have_text("1")
    expect(store.order_count).to_have_text("0")


def test_checkout_timeout_preserves_cart(store: StorefrontPage):
    store.add_card_to_cart("gc-cinema")  # $30
    store.submit_checkout("qa@example.com", outcome="timeout")
    expect(store.checkout_feedback).to_contain_text("Gateway timeout")
    expect(store.cart_count).to_have_text("1")
    expect(store.order_count).to_have_text("0")


def test_checkout_approved_creates_order_and_persists(store: StorefrontPage):
    store.add_card_to_cart("gc-flight")  # $100
    store.apply_promo("SAVE10")
    store.submit_checkout("qa@example.com", outcome="approved")

    expect(store.checkout_feedback).to_contain_text("approved")
    expect(store.cart_count).to_have_text("0")
    expect(store.order_count).to_have_text("1")

    store.page.reload()
    store.tab_orders.click()
    expect(store.orders_view).to_be_visible()
    expect(store.orders_list).to_contain_text("SkyMiles Voucher x1")
    expect(store.orders_list).to_contain_text("$90.00")

    store.clear_history_btn.click()
    expect(store.empty_orders).to_be_visible()
    expect(store.order_count).to_have_text("0")
