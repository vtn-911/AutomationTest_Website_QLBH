import { test, expect, Browser, Page } from '@playwright/test';

const base_url = 'http://localhost:3001';

const makh = 'KH06';
const holot = 'Skibidi';
const tenkh = 'Nhi';
const phai = '1';
const diachi = 'Da Nang';
const sdt = '6666666';

const tenMoi = 'Cate';

test.describe.serial('CRUD Khach Hang', () => {
    let page: Page;

    test.beforeAll(async ({ browser }) => {
        page = await browser.newPage();

        await page.goto(base_url);

        await page.locator('#login_user').fill('Admin');
        await page.locator('#login_pass').fill('123456');

        await page.getByRole('button', { name: 'Đăng Nhập' }).click();

        await expect(page.locator('#login-overlay')).toBeHidden();
    });

    test.afterAll(async () => {
        await page.close();
    });

    test('insert customer', async () => {
        await page.locator('#makh').fill(makh);
        await page.locator('#holot').fill(holot);
        await page.locator('#tenkh').fill(tenkh);
        await page.locator('#phai').selectOption(phai);
        await page.locator('#diachi_kh').fill(diachi);
        await page.locator('#dienthoai_kh').fill(sdt);

        page.once('dialog', async dialog => {
            console.log(dialog.message());
            await dialog.accept();
        });

        await page.getByRole('button', { name: 'Thêm Khách Hàng' }).click();

        const row = page.locator('#tableKhachHang tbody tr')
            .filter({ hasText: makh });

        await expect(row).toContainText(makh);
    });

    test('edit customer', async () => {
        const row = page.locator('#tableKhachHang tbody tr')
            .filter({ hasText: makh });

        await row.getByRole('button', { name: /Sửa/ }).click();

        await expect(page.locator('#makh')).toHaveValue(makh);

        await page.locator('#tenkh').fill(tenMoi);

        page.once('dialog', async dialog => {
            console.log(dialog.message());
            await dialog.accept();
        });

        await page.locator('.btn-add').click();

        await expect(
            page.locator('#tableKhachHang tbody tr')
                .filter({ hasText: makh })
        ).toContainText(tenMoi);
    });

    test('delete customer', async () => {
        const row = page.locator('#tableKhachHang tbody tr')
            .filter({ hasText: makh });

        await expect(row).toBeVisible();

        page.once('dialog', async dialog => {
            console.log('Dialog:', dialog.message());
            await dialog.accept();
        });

        await row.getByRole('button', { name: /Xóa/ }).click();

        await expect(
            page.locator('#tableKhachHang tbody tr')
                .filter({ hasText: makh })
        ).toHaveCount(0);
    });
});