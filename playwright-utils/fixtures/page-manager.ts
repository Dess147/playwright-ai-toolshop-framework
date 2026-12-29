import type { Page } from '@playwright/test';
import { AccountPage } from '../pages/account-page';
import { CartPage } from '../pages/cart-page';
import { CheckoutPage } from '../pages/checkout-page';
import { HeaderComponent } from '../pages/header-component';
import { HomePage } from '../pages/home-page';
import { LoginPage } from '../pages/login-page';
import { ProductDetailPage } from '../pages/product-detail-page';
import { ProductListPage } from '../pages/product-list-page';
import { RegisterPage } from '../pages/register-page';

export class PageManager {
  readonly accountPage: AccountPage;
  readonly cartPage: CartPage;
  readonly checkoutPage: CheckoutPage;
  readonly headerComponent: HeaderComponent;
  readonly homePage: HomePage;
  readonly loginPage: LoginPage;
  readonly productDetailPage: ProductDetailPage;
  readonly productListPage: ProductListPage;
  readonly registerPage: RegisterPage;

  constructor(page: Page) {
    this.accountPage = new AccountPage(page);
    this.cartPage = new CartPage(page);
    this.checkoutPage = new CheckoutPage(page);
    this.headerComponent = new HeaderComponent(page);
    this.homePage = new HomePage(page);
    this.loginPage = new LoginPage(page);
    this.productDetailPage = new ProductDetailPage(page);
    this.productListPage = new ProductListPage(page);
    this.registerPage = new RegisterPage(page);
  }
}
