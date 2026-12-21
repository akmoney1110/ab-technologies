export const labs=[
{title:'Unit testing',subtitle:'Tuition calculation · Python / unittest',guide:'Run the tests. Repair the discount calculation, then add a boundary test for zero tuition and a test for invalid discounts.',code:`def tuition(amount, discount):
    if amount < 0 or not 0 <= discount <= 100:
        raise ValueError('Invalid amount or discount')
    return amount - discount
`,tests:`import unittest
class TuitionTests(unittest.TestCase):
    def test_discount(self):
        self.assertEqual(tuition(10000, 10), 9000)
    def test_no_discount(self):
        self.assertEqual(tuition(10000, 0), 10000)
    def test_invalid(self):
        with self.assertRaises(ValueError):
            tuition(-1, 0)
`},
{title:'Integration testing',subtitle:'Enrollment pipeline · service contracts',guide:'Run the workflow with each dependency failure. Verify that failed payments never create enrollments. Repair the workflow and add a notification failure test.',code:`def enroll(student, payment, notify):
    if not student:
        return {'status': 400, 'enrolled': False}
    paid = payment()
    notify(student)
    return {'status': 201, 'enrolled': True}
`,tests:`import unittest
class EnrollmentTests(unittest.TestCase):
    def test_success(self):
        self.assertEqual(enroll('Ada', lambda: True, lambda s: None)['status'], 201)
    def test_failed_payment(self):
        self.assertFalse(enroll('Ada', lambda: False, lambda s: None)['enrolled'])
    def test_missing_student(self):
        self.assertEqual(enroll('', lambda: True, lambda s: None)['status'], 400)
`},
{title:'Static analysis',subtitle:'Maintainability · Python AST',guide:'Inspect the source without executing it. Remove unused local variables, replace eval, simplify branching and use descriptive names. Run analysis again.',code:`def process(x):
    unused = 123
    if x:
        if len(x) > 2:
            return eval(x)
    return None
`,tests:''},
{title:'Performance testing',subtitle:'Local benchmark · algorithm efficiency',guide:'Compare linear membership with a set. Increase the dataset and workload. Explain why constructing a set has a cost and why repeated lookups can benefit.',code:`def lookup(data, targets):
    return sum(t in data for t in targets)
`,tests:''}];
export const isQualityEngine=e=>/^se_quality_[1-4]$/.test(e||'');
