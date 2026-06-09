import { test, expect, Browser, Page } from '@playwright/test';

const base_url = 'http://localhost:3001';

const makh = 'KH06';
const holot = 'Skibidi';
const tenkh = 'Nhi';
const phai = '0';
const diachi = 'Da Nang';
const sdt = '6666666';

const tenMoi = 'Cate';

test.describe.serial('CRUD khách hàng', () => {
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

    test('TC1 - Thêm KH', async () => {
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

    test('TC2 - Sửa thông tin KH', async () => {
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

    test('TC3 - Xóa KH không có hóa đơn', async () => {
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
test.describe('Testcase không hợp lệ', () => {
    let page: Page;

    const KH_TC4 = 'KH107';
    const KH_TC5 = 'KH108';
    const KH_TC6 = 'KH109';

    test.beforeAll(async ({ browser }) => {
        page = await browser.newPage();

        await page.goto(base_url);

        await page.locator('#login_user').fill('Admin');
        await page.locator('#login_pass').fill('123456');
        await page.getByRole('button', { name: 'Đăng Nhập' }).click();

        await expect(page.locator('#login-overlay')).toBeHidden();

        // Dữ liệu TC6, TC7
        await page.locator('#makh').fill(KH_TC6);
        await page.locator('#holot').fill('Test');
        await page.locator('#tenkh').fill('Tú');
        await page.locator('#phai').selectOption('0');
        await page.locator('#diachi_kh').fill('Da Nang');
        await page.locator('#dienthoai_kh').fill('0123456789');

        page.once('dialog', async dialog => {
            await dialog.accept();
        });

        await page.getByRole('button', { name: 'Thêm Khách Hàng' }).click();
    });

    test.afterAll(async () => {
        await page.close();
    });

    test('TC4 - Thêm KH (thiếu dữ liệu)', async () => {

        await page.locator('#makh').fill(KH_TC4);
        await page.locator('#holot').fill('Test');
        await page.locator('#tenkh').fill('De');
        await page.locator('#phai').selectOption('1');
        await page.locator('#diachi_kh').fill('');
        await page.locator('#dienthoai_kh').fill('6666666');

        await page.getByRole('button', { name: 'Thêm Khách Hàng' }).click();

        await page.waitForTimeout(1000);

        const row = page.locator('#tableKhachHang tbody tr')
            .filter({ hasText: KH_TC4 });

        await expect(row).toHaveCount(0);
    });

    test('TC5 - Thêm KH (sai định dạng)', async () => {

        await page.locator('#makh').fill(KH_TC5);
        await page.locator('#holot').fill('Test');
        await page.locator('#tenkh').fill('De');
        await page.locator('#phai').selectOption('1');
        await page.locator('#diachi_kh').fill('Gia Lai');
        await page.locator('#dienthoai_kh').fill('66AS@78');

        await page.getByRole('button', { name: 'Thêm Khách Hàng' }).click();

        await page.waitForTimeout(1000);

        const row = page.locator('#tableKhachHang tbody tr')
            .filter({ hasText: KH_TC5 });

        await expect(row).toHaveCount(0);
    });

    test('TC6 - Sửa thông tin KH (thiếu dữ liệu)', async () => {

        const row = page.locator('#tableKhachHang tbody tr')
            .filter({ hasText: KH_TC6 });

        await row.getByRole('button', { name: /Sửa/ }).click();

        page.once('dialog', async dialog => {
            console.log(dialog.message());
            await dialog.accept();
        });

        await page.locator('#tenkh').fill('');
        await page.locator('.btn-add').click();

        await page.waitForTimeout(1000);

        const rowAfter = page.locator('#tableKhachHang tbody tr')
            .filter({ hasText: KH_TC6 });

        await expect(
            rowAfter.locator('td').nth(1)
        ).toHaveText('Test Tú');
    });

    test('TC7 - Sửa thông tin KH (sai định dạng)', async () => {

        const row = page.locator('#tableKhachHang tbody tr')
            .filter({ hasText: KH_TC6 });

        await row.getByRole('button', { name: /Sửa/ }).click();

        page.once('dialog', async dialog => {
            console.log(dialog.message());
            await dialog.accept();
        });

        await page.locator('#dienthoai_kh').fill('66AS@78');

        await page.locator('.btn-add').click();

        await page.waitForTimeout(1000);

        const rowAfter = page.locator('#tableKhachHang tbody tr')
            .filter({ hasText: KH_TC6 });

        await expect(
            rowAfter.locator('td').nth(4)
        ).toHaveText('0123456789');
    });

    test('TC8 - Xóa KH có hóa đơn', async () => {

        const row = page.locator('#tableKhachHang tbody tr')
            .filter({ hasText: 'KH01' });

        await expect(row).toBeVisible();

        page.once('dialog', async dialog => {
            console.log(dialog.message());
            await dialog.accept();
        });

        await row.getByRole('button', { name: /Xóa/ }).click();

        await page.waitForTimeout(1000);

        await expect(
            page.locator('#tableKhachHang tbody tr')
                .filter({ hasText: 'KH01' })
        ).toHaveCount(1);
    });
});
test.describe('Quản lý tài khoản', () => {
    let adminPage: Page; 

    const adminUser = 'Meme';
    const studentUser = 'Dao';

    test.beforeAll(async ({ browser }) => {
        adminPage = await browser.newPage();

        adminPage.on('dialog', async dialog => {
            console.log('Dialog xuất hiện:', dialog.message());
            await dialog.accept();
        });

        await adminPage.goto(base_url);
        await adminPage.locator('#login_user').fill('Admin');
        await adminPage.locator('#login_pass').fill('123456');
        await adminPage.getByRole('button', { name: 'Đăng Nhập' }).click();
        await expect(adminPage.locator('#login-overlay')).toBeHidden();
        
        await adminPage.getByText('Hệ Thống (C9)').click();
    });

    test.afterAll(async () => {
        await adminPage.close();
    });

    test('TC9 - Tạo TK Admin & login TK Admin', async ({ browser }) => {
        await adminPage.locator('#new_user').fill(adminUser);
        await adminPage.locator('#new_pass').fill('123');
        await adminPage.locator('#new_role').selectOption('ADMIN');
        await adminPage.getByRole('button', { name: /Tạo tài khoản/i }).click();
        await adminPage.waitForTimeout(500); 

        const newPage = await browser.newPage();
        await newPage.goto(base_url);

        await newPage.locator('#login_user').fill(adminUser);
        await newPage.locator('#login_pass').fill('123');
        await newPage.getByRole('button', { name: 'Đăng Nhập' }).click();
        await expect(newPage.locator('#login-overlay')).toBeHidden();

        await expect(newPage.getByText('Hệ Thống (C9)')).toBeVisible();
        
        await newPage.close();
    });

    test('TC10 - Tạo TK HọcSinh & login TK HọcSinh', async ({ browser }) => {
        await adminPage.locator('#new_user').fill(studentUser);
        await adminPage.locator('#new_pass').fill('123');
        await adminPage.locator('#new_role').selectOption('HOCSINH');
        await adminPage.getByRole('button', { name: /Tạo tài khoản/i }).click();
        await adminPage.waitForTimeout(500);

        const newPage = await browser.newPage();
        await newPage.goto(base_url);

        await newPage.locator('#login_user').fill(studentUser);
        await newPage.locator('#login_pass').fill('123');
        await newPage.getByRole('button', { name: 'Đăng Nhập' }).click();
        await expect(newPage.locator('#login-overlay')).toBeHidden();

        await expect(newPage.getByText('Hệ Thống (C9)')).not.toBeVisible();
        
        await newPage.close();
    });
});