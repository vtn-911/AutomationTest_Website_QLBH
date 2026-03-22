import {test, expect, Page} from '@playwright/test';
const base_url : String = "http://localhost:3001"
async function login(page:Page) {
    await page.goto(`${base_url}`)
    await page.locator('#login_user').fill('Admin')
    await page.locator('#login_pass').fill('123456')
    await page.getByRole('button', {name: 'Đăng Nhập'}).click()
    await expect(page.locator('#login-overlay')).toBeHidden()
}
    
test('insert customer', async({page})=>{
    await login(page)
    await page.locator('#makh').fill('KH06')
    await page.locator('#holot').fill('Mega')
    await page.locator('#tenkh').fill('Nhi')
    await page.locator('#phai').selectOption('0')
    await page.locator('#diachi_kh').fill('Da Nang')
    await page.locator('#dienthoai_kh').fill('6666666')
    await page.getByRole('button', {name: 'Thêm Khách Hàng'}).click()
    page.on('dialog', async dialog=>{
        expect(dialog.message()).toContain('Thành công!');
        await dialog.accept();
    })
    const lastRow = page.locator('#tableKhachHang tbody tr').last()
    await expect(lastRow).toContainText(/KH06/)
})