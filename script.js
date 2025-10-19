function calculateLoanEligibility() {
    const monthlyIncome = parseFloat(document.getElementById('monthlyIncome').value);
    const otherIncome = parseFloat(document.getElementById('otherIncome').value);
    const otherDebts = parseFloat(document.getElementById('otherDebts').value);
    const interestRate = parseFloat(document.getElementById('interestRate').value);
    const loanTerm = parseFloat(document.getElementById('loanTerm').value);

    // ตรวจสอบข้อมูลที่จำเป็น
    if (isNaN(monthlyIncome) || monthlyIncome <= 0 ||
        isNaN(interestRate) || interestRate <= 0 ||
        isNaN(loanTerm) || loanTerm <= 0) {
        alert('กรุณาป้อนข้อมูลในช่องที่มีเครื่องหมายดอกจัน (*) และตรวจสอบให้แน่ใจว่าเป็นตัวเลขที่ถูกต้อง');
        return;
    }

    // ตรวจสอบค่าเริ่มต้นสำหรับ optional fields
    const totalMonthlyIncome = monthlyIncome + (isNaN(otherIncome) ? 0 : otherIncome);
    const totalOtherDebts = isNaN(otherDebts) ? 0 : otherDebts;

    // อัตราส่วนภาระหนี้ต่อรายได้ (Debt-to-Income Ratio - DTI)
    // โดยทั่วไป ธนาคารจะมีเกณฑ์ DTI ประมาณ 40-70% ขึ้นอยู่กับนโยบาย
    // ในตัวอย่างนี้ ผมจะใช้ค่าที่สมมติขึ้นมา
    // สมมติว่าธนาคารให้ภาระผ่อนต่อเดือนไม่เกิน 60% ของรายได้สุทธิหลังหักหนี้อื่น
    const maxDebtRatio = 0.60; // 60%
    const availableIncomeForLoan = totalMonthlyIncome * maxDebtRatio - totalOtherDebts;

    if (availableIncomeForLoan <= 0) {
        document.getElementById('estimatedLoanAmount').textContent = '0.00';
        alert('รายได้ไม่เพียงพอสำหรับวงเงินกู้ หรือมีภาระหนี้อื่นสูงเกินไป');
        return;
    }

    const monthlyInterestRate = (interestRate / 100) / 12; // อัตราดอกเบี้ยต่อเดือน
    const numberOfPayments = loanTerm * 12; // จำนวนงวดทั้งหมด

    let estimatedLoanAmount;
    if (monthlyInterestRate === 0) {
        // กรณีอัตราดอกเบี้ย 0% (ไม่น่าจะเกิดขึ้นจริงกับสินเชื่อบ้าน แต่เผื่อไว้)
        estimatedLoanAmount = availableIncomeForLoan * numberOfPayments;
    } else {
        // สูตรคำนวณ Present Value (PV) ของ Annuity (วงเงินกู้)
        // จากการรู้ค่าผ่อนต่อเดือนสูงสุดที่เราสามารถจ่ายได้ (availableIncomeForLoan)
        estimatedLoanAmount = availableIncomeForLoan * ((1 - Math.pow(1 + monthlyInterestRate, -numberOfPayments)) / monthlyInterestRate);
    }

    // ปัดเศษให้เป็นหลักหมื่นหรือแสนใกล้เคียง (ตามหลักการประมาณของธนาคาร)
    // เช่น ปัดลงให้เป็นจำนวนเต็มหลักหมื่น
    estimatedLoanAmount = Math.floor(estimatedLoanAmount / 10000) * 10000;


    document.getElementById('estimatedLoanAmount').textContent = estimatedLoanAmount.toLocaleString(undefined, {
        minimumFractionDigits: 2,
        maximumFractionDigits: 2
    });
}

function resetForm() {
    document.getElementById('monthlyIncome').value = '';
    document.getElementById('otherIncome').value = '0';
    document.getElementById('otherDebts').value = '0';
    document.getElementById('interestRate').value = '';
    document.getElementById('loanTerm').value = '';
    document.getElementById('estimatedLoanAmount').textContent = ''; // ล้างค่าผลลัพธ์
}