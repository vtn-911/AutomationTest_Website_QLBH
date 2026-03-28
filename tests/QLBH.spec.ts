import { test, expect, Page } from '@playwright/test';
const base_url: string = "http://localhost:3001"
test.beforeEach(async ({ page }) => {
    await page.goto(`${base_url}`)
    await page.locator('#login_user').fill('Admin')
    await page.locator('#login_pass').fill('123456')
    await page.getByRole('button', { name: 'Đăng Nhập' }).click()
    await expect(page.locator('#login-overlay')).toBeHidden()
})
// Them khach hang 
const makh: string = 'KH06'
const holot: string = 'Skibidi'
const tenkh: string = 'Nhi'
const phai: string = '1'
const diachi: string = 'Da Nang'
const sdt: string = '6666666'

const tenMoi: string = 'Cate'
test('insert customer', async ({ page }) => {
    await page.locator('#makh').fill(makh)
    await page.locator('#holot').fill(holot)
    await page.locator('#tenkh').fill(tenkh)
    await page.locator('#phai').selectOption(phai)
    await page.locator('#diachi_kh').fill(diachi)
    await page.locator('#dienthoai_kh').fill(sdt)
    await page.getByRole('button', { name: 'Thêm Khách Hàng' }).click()
    page.on('dialog', async dialog => {
        expect(dialog.message()).toContain('Thành công!');
        await dialog.accept();
    })
    const lastRow = page.locator('#tableKhachHang tbody tr').last()
    await expect(lastRow).toContainText(/KH06/)
})
// Sua thong tin KH
test('edit customer', async ({ page }) => {
    await page.locator('#tableKhachHang tbody tr')
        .filter({ hasText: makh })
        .getByRole('button', { name: /Sửa/ })
        .click()
    await page.waitForTimeout(500)
    await expect(page.locator('#makh')).toHaveValue(makh)
    await expect(page.locator('#holot')).toHaveValue(holot)
    await expect(page.locator('#tenkh')).toHaveValue(tenkh)
    await expect(page.locator('#phai')).toHaveValue(phai)
    await expect(page.locator('#diachi_kh')).toHaveValue(diachi)
    await expect(page.locator('#dienthoai_kh')).toHaveValue(sdt)
    await expect(page.locator('.btn-add')).toHaveText('Cập Nhật Khách Hàng')
    await page.locator('#tenkh').fill(tenMoi)
    await page.locator('.btn-add').click()
    page.on('dialog', async dialog => {
        expect(dialog.message()).toContain('Cập nhật thành công!')
        await dialog.accept()
    })
    const row = page.locator('#tableKhachHang tbody tr').filter({ hasText: makh })
    await expect(row).toContainText(tenMoi)
})
// Xoa khach hang
test('deleted customer', async ({ page }) => {
    const row = page.locator('#tableKhachHang tbody tr').filter({ hasText: makh })
    await expect(row).toBeVisible();
    page.on('dialog', async dialog => {
        console.log('Dialog:', dialog.message());
        await dialog.accept()
    })
    await row.getByRole('button', { name: /Xóa/ }).click();
    await expect(page.locator('#tableKhachHang tbody tr').filter({ hasText: makh })).toHaveCount(0);
})
