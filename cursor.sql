declare
cursor employee_cur is select*from mp for update of salary;
begin
for employee_ree in employee_cur
loop
update mp set salary=salary+500
where current of employee_cur;
end loop;
end;