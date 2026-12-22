import type { Page } from '@playwright/test';
import { AccountPage } from '../pages/account-page';
import { HeaderComponent } from '../pages/header-component';
import { HomePage } from '../pages/home-page';
import { LoginPage } from '../pages/login-page';

export class PageManager {
  readonly accountPage: AccountPage;
  readonly headerComponent: HeaderComponent;
  readonly homePage: HomePage;
  readonly loginPage: LoginPage;

  constructor(page: Page) {
    this.accountPage = new AccountPage(page);
    this.headerComponent = new HeaderComponent(page);
    this.homePage = new HomePage(page);
    this.loginPage = new LoginPage(page);
  }
}
