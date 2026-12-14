declare
cursor employee_cur is select*from mp1 for update of salary;
begin
for employee_rec in employee_cur
loop
update mp1 set salary=salary+500
where current of employee_cur;
end loop;
end;