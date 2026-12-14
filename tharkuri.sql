create procedure raise_kat
(vdept in emp6.dept_no %type,percentage number)
is
begin
update emp6 set salary=salary*(1+percentage/100)
where dept_no=vdept;
end;